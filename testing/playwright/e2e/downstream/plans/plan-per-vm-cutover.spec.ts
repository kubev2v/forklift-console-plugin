import { expect } from '@playwright/test';

import { sharedProviderCustomPlanFixtures as test } from '../../../fixtures/resourceFixtures';
import { PlanDetailsPage } from '../../../page-objects/PlanDetailsPage/PlanDetailsPage';
import { VmCutoverModal } from '../../../page-objects/PlanDetailsPage/tabs/VmCutoverModal';
import { DOWNSTREAM_PLAN_UI_TIMEOUT_MS } from '../../../utils/resource-manager/constants';
import { V5_1_0 } from '../../../utils/version/constants';
import { requireVersion } from '../../../utils/version/version';

/**
 * Per-VM cutover (MTV-6897 / MTV-6895 / #3056).
 *
 * Covers the warm-only Cutover column + per-row kebab + VmCutoverMigrationModal
 * (ASAP / scheduled / Inherit from plan) and the plan-level Cutover header.
 *
 * Oracle: docs/test-report-mtv-6897-per-vm-cutover.md + live qemtv-09 retake
 * .playwright-mcp/MTV-6897-retake/09-13.webp.
 *
 * NOTE: the full “schedule + remove override” flow requires an active warm
 * Migration (k8sPatch /spec/vmCutover). The downstream helpers for that are
 * out of scope for this spec; the modal-interaction tests below cover the
 * UI that was actually shipped and are gated on a warm plan.
 */

test.describe('Plan — Per-VM Cutover (MTV-6897)', { tag: '@downstream' }, () => {
  requireVersion(test, V5_1_0);
  test.describe.configure({ timeout: DOWNSTREAM_PLAN_UI_TIMEOUT_MS });

  test.beforeEach(async ({ createCustomPlan, page }) => {
    await test.step('create a warm plan (1 VM)', async () => {
      const plan = await createCustomPlan({
        includeTargetNamespace: true,
        migrationType: 'warm',
        virtualMachines: [{ folder: 'vm' }],
      });

      const name = plan.metadata?.name ?? '';
      const ns = plan.metadata?.namespace ?? '';

      const details = new PlanDetailsPage(page);
      await details.navigate(name, ns);
    });
  });

  test('warm VMs tab shows Cutover column and plan Actions include cutover', async ({ page }) => {
    const details = new PlanDetailsPage(page);
    const vmTab = details.virtualMachinesTab;

    await test.step('open the Virtual machines tab', async () => {
      await vmTab.navigateToVirtualMachinesTab();
      await vmTab.verifyTableLoaded();
    });

    await test.step('Cutover column is present (warm-only) and manageable', async () => {
      await expect(vmTab.table.getColumns()).resolves.toEqual(expect.arrayContaining(['Cutover']));
      // cspell:disable-next-line -- togglable is project jargon
      // Manage columns lists Cutover as a togglable column
      await page.getByTestId('manage-columns-button').click();
      await expect(page.getByTestId('manage-columns-modal')).toBeVisible();
      await expect(page.getByRole('checkbox', { name: 'Cutover' })).toBeVisible();
      await page.getByTestId('manage-columns-cancel-button').click();
      await expect(page.getByTestId('manage-columns-modal')).not.toBeVisible();
    });

    await test.step('Cutover column can be hidden and restored', async () => {
      await vmTab.table.disableColumn('Cutover');
      await expect(vmTab.table.isColumnVisible('Cutover')).resolves.toBe(false);
      await vmTab.table.enableColumn('Cutover');
      await expect(vmTab.table.isColumnVisible('Cutover')).resolves.toBe(true);
    });

    await test.step('plan header still exposes the plan-level cutover action', async () => {
      await page
        .getByRole('button', { name: /actions/iu })
        .first()
        .click();
      await expect(
        page.getByRole('menuitem', { name: /schedule cutover|edit cutover/iu }),
      ).toBeVisible();
      await page.keyboard.press('Escape');
    });
  });

  test('cold plan does not expose the Cutover column', async ({ createCustomPlan, page }) => {
    let coldPlanName = '';
    let coldPlanNamespace = '';

    await test.step('recreate as a cold plan in the same spec', async () => {
      const coldPlan = await createCustomPlan({
        includeTargetNamespace: true,
        migrationType: 'cold',
        virtualMachines: [{ folder: 'vm' }],
      });
      coldPlanName = coldPlan.metadata?.name ?? '';
      coldPlanNamespace = coldPlan.metadata?.namespace ?? '';

      const details = new PlanDetailsPage(page);
      await details.navigate(coldPlanName, coldPlanNamespace);
    });

    const details = new PlanDetailsPage(page);
    const vmTab = details.virtualMachinesTab;

    await test.step('open the Virtual machines tab', async () => {
      await vmTab.navigateToVirtualMachinesTab();
      await vmTab.verifyTableLoaded();
    });

    await test.step('no Cutover column on cold', async () => {
      await expect(vmTab.table.isColumnVisible('Cutover')).resolves.toBe(false);
    });
  });

  test('per-VM kebab opens the Cutover modal with Inherit option', async ({ page }) => {
    const details = new PlanDetailsPage(page);
    const vmTab = details.virtualMachinesTab;
    const modal = new VmCutoverModal(page);

    await test.step('open the VMs tab', async () => {
      await vmTab.navigateToVirtualMachinesTab();
      await vmTab.verifyTableLoaded();
    });

    await test.step('open the per-VM actions kebab', async () => {
      // The table is warm; rows may not yet have a Migration phase, so the kebab
      // is only guaranteed when a Migration exists. Assert its presence where it
      // can be exercised — the spec is version-gated to a build that ships it.
      const kebab = page.getByTestId('vm-cutover-modal-toggle').first();
      await expect(kebab).toBeVisible();
      await kebab.click();
    });

    await test.step('kebab exposes the Edit/Schedule cutover item', async () => {
      await expect(page.getByTestId('edit-vm-cutover-item')).toBeVisible();
      await page.getByTestId('edit-vm-cutover-item').click();
    });

    await test.step('modal opens with three modes including Inherit', async () => {
      await modal.waitForOpen();
      await expect(modal.asapRadio).toBeVisible();
      await expect(modal.scheduledRadio).toBeVisible();
      await expect(modal.inheritRadio).toBeVisible();
      await expect(page.getByText('Cutover as soon as possible')).toBeVisible();
      await expect(page.getByText('Cutover at a specific time')).toBeVisible();
      await expect(page.getByText('Inherit cutover from plan')).toBeVisible();
    });

    await test.step('scheduled reveals DatePicker + past-time alert handling', async () => {
      await modal.scheduledRadio.check();
      await expect(modal.scheduledRadio).toBeChecked();
      await expect(page.getByPlaceholder('YYYY-MM-DD')).toBeVisible();
      await expect(page.getByLabel('Cutover time')).toBeVisible();
      // An info alert appears only when the picked time is in the past — assert
      // the control exists rather than asserting the alert text here.
      await expect(modal.setCutoverButton).toBeVisible();
      await expect(modal.cancelButton).toBeVisible();
    });

    await test.step('Inherit switches the primary action to Remove cutover', async () => {
      await modal.inheritRadio.check();
      await expect(modal.inheritRadio).toBeChecked();
      await expect(page.getByRole('button', { name: 'Remove cutover' })).toBeVisible();
      await expect(page.getByText(/this vm will pause until cutover is scheduled/iu)).toBeVisible();
    });

    await test.step('dismiss the modal', async () => {
      await modal.cancelButton.click();
      await modal.waitForClosed();
    });
  });
});
