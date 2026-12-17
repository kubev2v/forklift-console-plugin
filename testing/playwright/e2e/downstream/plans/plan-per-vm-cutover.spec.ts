import { expect } from '@playwright/test';

import { sharedProviderCustomPlanFixtures as test } from '../../../fixtures/resourceFixtures';
import { PlanDetailsPage } from '../../../page-objects/PlanDetailsPage/PlanDetailsPage';
import { VmCutoverModal } from '../../../page-objects/PlanDetailsPage/tabs/VmCutoverModal';
import { DOWNSTREAM_PLAN_UI_TIMEOUT_MS } from '../../../utils/resource-manager/constants';
import { V5_1_0 } from '../../../utils/version/constants';
import { requireVersion } from '../../../utils/version/version';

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
    });

    await test.step('Cutover column can be hidden and restored', async () => {
      await vmTab.table.disableColumn('Cutover');
      await expect(vmTab.table.isColumnVisible('Cutover')).resolves.toBe(false);
      await vmTab.table.enableColumn('Cutover');
      await expect(vmTab.table.isColumnVisible('Cutover')).resolves.toBe(true);
    });

    await test.step('plan header still exposes the plan-level cutover action', async () => {
      await details.expectPlanCutoverActionVisible();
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
      await vmTab.openPerVmCutoverModal();
    });

    await test.step('modal opens with three modes including Inherit', async () => {
      await modal.waitForOpen();
      await expect(modal.asapRadio).toBeVisible();
      await expect(modal.scheduledRadio).toBeVisible();
      await expect(modal.inheritRadio).toBeVisible();
    });

    await test.step('scheduled reveals DatePicker', async () => {
      await modal.scheduledRadio.check();
      await expect(modal.scheduledRadio).toBeChecked();
      await expect(modal.cutoverDateInput).toBeVisible();
      await expect(modal.cutoverTimeInput).toBeVisible();
      await expect(modal.setCutoverButton).toBeVisible();
      await expect(modal.cancelButton).toBeVisible();
    });

    await test.step('Inherit switches the primary action to Remove cutover', async () => {
      await modal.inheritRadio.check();
      await expect(modal.inheritRadio).toBeChecked();
      await expect(modal.removeCutoverButton).toBeVisible();
    });

    await test.step('dismiss the modal', async () => {
      await modal.cancelButton.click();
      await modal.waitForClosed();
    });
  });
});
