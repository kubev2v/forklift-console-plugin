import { expect, type Page } from '@playwright/test';

import type { PlanTestData } from '../../types/test-data';
import { MIGRATION_TIMEOUT_PREFIX } from '../../utils/formatMigrationTimeoutDetail';
import { NavigationHelper } from '../../utils/NavigationHelper';
import { K8S_RECONCILE_TIMEOUT, PLAN_READY_TIMEOUT } from '../../utils/resource-manager/constants';
import { testLog } from '../../utils/testLog';
import { isEmpty, prepareConsolePage } from '../../utils/utils';
import { InspectVirtualMachinesModal } from '../InspectVirtualMachinesModal';

import { AutomationTab } from './tabs/AutomationTab';
import { DetailsTab } from './tabs/DetailsTab';
import { HooksTab } from './tabs/HooksTab';
import { MappingsTab } from './tabs/MappingsTab';
import { ResourcesTab } from './tabs/ResourcesTab';
import { SettingsTab } from './tabs/SettingsTab';
import { VirtualMachinesTab } from './tabs/VirtualMachinesTab';

export class PlanDetailsPage {
  private readonly navigation: NavigationHelper;
  public readonly automationTab: AutomationTab;
  public readonly detailsTab: DetailsTab;
  public readonly hooksTab: HooksTab;
  public readonly mappingsTab: MappingsTab;
  protected readonly page: Page;
  public readonly resourcesTab: ResourcesTab;
  public readonly settingsTab: SettingsTab;
  public readonly virtualMachinesTab: VirtualMachinesTab;

  constructor(page: Page) {
    this.page = page;
    this.automationTab = new AutomationTab(page);
    this.detailsTab = new DetailsTab(page);
    this.hooksTab = new HooksTab(page);
    this.settingsTab = new SettingsTab(page);
    this.mappingsTab = new MappingsTab(page);
    this.navigation = new NavigationHelper(page);
    this.resourcesTab = new ResourcesTab(page);
    this.virtualMachinesTab = new VirtualMachinesTab(page);
  }

  async clickActionsMenuAndStart(): Promise<void> {
    await this.page.getByTestId('plan-actions-dropdown-button').click();
    const startItem = this.page.getByTestId('plan-actions-start-menuitem');
    // PF6 marks disabled menu items with aria-disabled="true" (not the native disabled attribute).
    // Wait for that attribute to clear before clicking so we don't hit the action timeout.
    await expect(startItem).not.toHaveAttribute('aria-disabled', 'true', { timeout: 120000 });
    await startItem.click();
    await this.page.getByTestId('modal-confirm-button').click();
  }

  async clickInspectVmsButton(): Promise<void> {
    await expect(this.inspectVmsButton).toBeVisible();
    await this.inspectVmsButton.click();
  }

  async clickStartButtonInStatus(): Promise<void> {
    await this.page.getByTestId('plan-start-button-status').click();
    await this.page.getByTestId('modal-confirm-button').click();
  }

  /**
   * Closes the critical concerns drawer panel.
   */
  async closeConcernsDrawer(): Promise<void> {
    const closeButton = this.page.getByRole('button', { name: /Close drawer panel/iu });
    await closeButton.click();
    await expect(this.concernsDrawerPanel).not.toBeVisible();
  }

  /**
   * Returns the concerns drawer panel element.
   */
  get concernsDrawerPanel() {
    return this.page.locator('.plan-concerns-panel');
  }

  /**
   * Returns the critical concerns alert element.
   */
  get criticalConcernsAlert() {
    return this.page.getByTestId('plan-critical-alert');
  }

  /** Deletes the plan via the details page Actions menu, confirming in the plan-specific PlanDeleteModal. */
  async deletePlan(): Promise<void> {
    await this.waitForPlanEditable();
    await this.page.getByTestId('plan-actions-dropdown-button').click();
    const deleteItem = this.page.getByRole('menuitem', { exact: true, name: 'Delete' });
    await expect(deleteItem).toBeVisible();
    await expect(deleteItem).not.toHaveAttribute('aria-disabled', 'true', {
      timeout: K8S_RECONCILE_TIMEOUT,
    });
    await deleteItem.click();

    const deleteModal = this.page.getByRole('dialog', { name: 'Delete plan' });
    await expect(deleteModal).toBeVisible();
    await deleteModal.getByTestId('modal-confirm-button').click();
    await expect(deleteModal).not.toBeVisible();
  }

  async duplicatePlan(newPlanName: string, namespace: string): Promise<void> {
    await this.page.getByTestId('plan-actions-dropdown-button').click();
    const duplicateItem = this.page.getByRole('menuitem', { name: 'Duplicate' });
    // PF6 marks disabled menu items with aria-disabled="true" (not the native disabled attribute).
    // Duplicate is disabled under CannotStart while the plan reconciles — wait for the attribute to clear.
    await expect(duplicateItem).not.toHaveAttribute('aria-disabled', 'true', {
      timeout: K8S_RECONCILE_TIMEOUT,
    });
    await duplicateItem.click();
    const duplicateModal = this.page.getByRole('dialog', { name: 'Duplicate migration plan' });
    await expect(duplicateModal).toBeVisible();
    const nameInput = duplicateModal.locator('#name');
    await nameInput.clear();
    await nameInput.fill(newPlanName);
    await duplicateModal.getByTestId('modal-confirm-button').click();
    await expect(duplicateModal).not.toBeVisible();
    await this.navigate(newPlanName, namespace);
  }

  async expectPlanCutoverActionVisible(): Promise<void> {
    await this.openActionsMenu();
    await expect(this.planCutoverMenuItem).toBeVisible();
    await this.page.keyboard.press('Escape');
  }

  async getMigrationProgress(): Promise<string> {
    const statusContainer = this.page.getByTestId('plan-status-container');
    const statusElement = statusContainer.locator('[data-testid^="plan-status-"]').first();
    const labelText = await statusElement.textContent();
    const statusText = labelText?.trim() ?? '';

    let percentage = '';
    try {
      const percentageElement = this.page.getByTestId('plan-progress-percentage');
      const isPercentageVisible = await percentageElement.isVisible({ timeout: 1000 });
      if (isPercentageVisible) {
        const percentageText = await percentageElement.textContent({ timeout: 2000 });
        if (percentageText) {
          percentage = ` (${percentageText.trim()})`;
        }
      }
    } catch {
      // Percentage not available
    }

    return `${statusText}${percentage}`;
  }

  async getMigrationStatus(): Promise<{
    isSuccess: boolean;
    isTerminal: boolean;
    percentage: string;
    status: string;
  }> {
    const statusContainer = this.page.getByTestId('plan-status-container');
    const statusElement = statusContainer.getByTestId('plan-status-label');
    const statusText = (await statusElement.textContent())?.trim() ?? '';
    let percentage = 'N/A';
    try {
      const percentageElement = this.page.getByTestId('plan-progress-percentage');
      const isPercentageVisible = await percentageElement.isVisible({ timeout: 1000 });
      if (isPercentageVisible) {
        const percentageText = await percentageElement.textContent({ timeout: 2000 });
        if (percentageText) {
          percentage = percentageText.replace('%', '').trim();
        }
      }
    } catch {
      // Percentage not available
    }

    const terminalStates: Record<string, { isSuccess: boolean; isTerminal: boolean }> = {
      archived: { isSuccess: false, isTerminal: true },
      canceled: { isSuccess: false, isTerminal: true },
      'cannot start': { isSuccess: false, isTerminal: true },
      complete: { isSuccess: true, isTerminal: true },
      incomplete: { isSuccess: false, isTerminal: true },
      'migration running': { isSuccess: false, isTerminal: false },
      paused: { isSuccess: false, isTerminal: false },
      'ready for migration': { isSuccess: false, isTerminal: false },
      unknown: { isSuccess: false, isTerminal: false },
    };

    const lowerStatus = statusText.toLowerCase();
    const statusInfo = terminalStates[lowerStatus] ?? { isSuccess: false, isTerminal: false };
    return {
      isSuccess: statusInfo.isSuccess,
      isTerminal: statusInfo.isTerminal,
      percentage,
      status: statusText,
    };
  }

  /**
   * Checks if the critical concerns alert is visible.
   */
  hasCriticalConcernsAlert(): Promise<boolean> {
    return this.criticalConcernsAlert.isVisible({ timeout: 3000 }).catch(() => false);
  }

  get inspectVmsButton() {
    return this.page.getByTestId('plan-inspect-vms-button');
  }

  isInspectVmsButtonDisabled(): Promise<boolean> {
    return this.inspectVmsButton.isDisabled();
  }

  async navigate(planName: string, namespace: string, tab?: string): Promise<void> {
    await this.navigation.navigateToK8sResource({
      name: planName,
      namespace,
      resource: 'Plan',
      tab,
    });
    await prepareConsolePage(this.page);
    await this.verifyPlanTitle(planName);
  }

  async openActionsMenu(): Promise<void> {
    await this.planActionsDropdownButton.click();
  }

  /**
   * Opens the critical concerns drawer panel by clicking "View all critical concerns".
   */
  async openConcernsDrawer(): Promise<void> {
    const viewAllButton = this.page.getByTestId('view-all-critical-concerns-button');
    await viewAllButton.click();
    await expect(this.concernsDrawerPanel).toBeVisible();
  }

  async openInspectModal(): Promise<InspectVirtualMachinesModal> {
    const inspectModal = new InspectVirtualMachinesModal(this.page);
    await this.clickInspectVmsButton();
    await inspectModal.waitForModalOpen();
    await inspectModal.waitForVmTableLoaded();
    return inspectModal;
  }

  get planActionsDropdownButton() {
    return this.page.getByTestId('plan-actions-dropdown-button');
  }

  get planCutoverMenuItem() {
    return this.page.getByRole('menuitem', { name: /schedule cutover|edit cutover/iu });
  }

  async renameVMs(planData: PlanTestData): Promise<void> {
    const vmsToRename =
      planData.virtualMachines?.filter((vm) => vm.targetName && vm.targetName !== vm.sourceName) ??
      [];

    if (isEmpty(vmsToRename)) {
      return;
    }

    await this.virtualMachinesTab.navigateToVirtualMachinesTab();

    await this.virtualMachinesTab.verifyVirtualMachinesTab(planData);

    for (const vm of vmsToRename) {
      if (vm.targetName && vm.sourceName) {
        await this.virtualMachinesTab.renameVM(vm.sourceName, vm.targetName);
      }
    }
  }

  async verifyBasicPlanDetailsPage(planData: PlanTestData) {
    await this.verifyPlanTitle(planData.planName);
    await this.verifyNavigationTabs();
    await this.detailsTab.navigateToDetailsTab();
    await this.detailsTab.verifyDetailsTab(planData);
    if (planData.additionalPlanSettings?.targetPowerState) {
      await this.settingsTab.verifyTargetPowerStateSetting(
        planData.additionalPlanSettings.targetPowerState,
      );
    }
    await this.waitForPlanEditable();
    await this.virtualMachinesTab.navigateToVirtualMachinesTab();
    await this.virtualMachinesTab.verifyVirtualMachinesTab(planData);
  }

  async verifyBreadcrumbs() {
    await expect(this.page.getByTestId('breadcrumb-link-0')).toContainText('Plans');
    await expect(this.page.getByTestId('breadcrumb-item-1')).toContainText('Plan Details');
  }

  async verifyInspectVmsButtonVisible(): Promise<void> {
    await expect(this.inspectVmsButton).toBeVisible({ timeout: 15000 });
  }

  async verifyMigrationInProgress(): Promise<void> {
    await expect(this.page.getByTestId('plan-status-container')).not.toContainText(
      'Ready for migration',
      { timeout: 30000 },
    );

    await expect(this.page.getByTestId('plan-progress-spinner')).toBeVisible({ timeout: 30000 });
  }

  async verifyNavigationTabs(): Promise<void> {
    const detailsTab = this.page.locator('[data-test-id="horizontal-link-Details"]');
    await expect(detailsTab).toBeVisible();
    const virtualMachinesTab = this.page.locator(
      '[data-test-id="horizontal-link-Virtual machines"]',
    );
    await expect(virtualMachinesTab).toBeVisible();
  }

  // Deep inspection methods

  async verifyPlanDetailsURL(planName: string) {
    await expect(this.page).toHaveURL((url) =>
      url.toString().includes(`forklift.konveyor.io~v1beta1~Plan/${planName}`),
    );
  }

  async verifyPlanStatus(expectedStatus: string, soft = false): Promise<void> {
    await this.detailsTab.verifyPlanStatus(expectedStatus, soft);
  }

  async verifyPlanTitle(planName: string): Promise<void> {
    const titleLocator = this.page.getByTestId('resource-details-title');
    // Empty plan watches render " Unknown" until the Plan CR loads.
    await expect(titleLocator).toContainText(planName, { timeout: K8S_RECONCILE_TIMEOUT });
  }

  /**
   * Returns the "View all critical concerns" button.
   */
  get viewAllCriticalConcernsButton() {
    return this.page.getByTestId('view-all-critical-concerns-button');
  }

  async waitForMigrationCompletion(timeoutMs = 300000, logProgress = false): Promise<void> {
    const startTime = Date.now();
    let progressInterval: NodeJS.Timeout | null = null;

    if (logProgress) {
      const checkProgress = async () => {
        const progress = await this.getMigrationProgress();
        const elapsed = Math.round((Date.now() - startTime) / 1000);
        testLog(`Migration progress: ${progress} (${elapsed}s elapsed)`);
      };

      progressInterval = setInterval(checkProgress, 30000);
    }

    try {
      const endTime = Date.now() + timeoutMs;

      while (Date.now() < endTime) {
        const status = await this.getMigrationStatus();

        if (status.isTerminal) {
          testLog(`Migration completed: ${status.status} (success: ${status.isSuccess})`);

          if (status.isSuccess) {
            return;
          }
          throw new Error(`Migration failed with status: ${status.status}`);
        }

        await this.page.waitForTimeout(2000);
      }

      const currentStatus = await this.getMigrationStatus();
      throw new Error(
        `${MIGRATION_TIMEOUT_PREFIX} ${timeoutMs}ms. Status: ${currentStatus.status}`,
      );
    } finally {
      if (progressInterval) {
        clearInterval(progressInterval);
      }
    }
  }

  /**
   * Waits until the plan reaches a status where VM/plan edits are allowed.
   * New plans stay in Validating (VDDK check) until reconciliation finishes —
   * use PLAN_READY_TIMEOUT, not the short K8S reconcile budget.
   */
  async waitForPlanEditable(): Promise<void> {
    const statusLabel = this.page
      .getByTestId('plan-status-container')
      .getByTestId('plan-status-label');
    await expect(statusLabel).toHaveText(
      /Ready for migration|Cannot start|Incomplete|Canceled|Unknown/iu,
      { timeout: PLAN_READY_TIMEOUT },
    );
  }

  /**
   * Waits until the plan reaches 'Ready for migration'.
   * After creation, the controller runs VDDK validation which can transiently surface
   * 'Cannot start' before clearing. Use this instead of a soft verifyPlanStatus when
   * the test must block until the plan is genuinely ready to start.
   */
  async waitForPlanReady(timeoutMs = PLAN_READY_TIMEOUT): Promise<void> {
    const statusLabel = this.page
      .getByTestId('plan-status-container')
      .getByTestId('plan-status-label');
    await expect(statusLabel).toContainText('Ready for migration', { timeout: timeoutMs });
  }

  async waitForPlanStatus(expectedStatus: string): Promise<void> {
    const statusLabel = this.page
      .getByTestId('plan-status-container')
      .getByTestId('plan-status-label');
    await expect(statusLabel).toContainText(expectedStatus, { timeout: K8S_RECONCILE_TIMEOUT });
  }
}
