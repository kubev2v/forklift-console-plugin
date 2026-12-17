import { expect, type Locator, type Page } from '@playwright/test';

import type { PlanTestData } from '../../../types/test-data';
import { PLAN_SPEC_VIRTUAL_MACHINES_LIST_TEST_ID } from '../../../utils/constants';
import { K8S_RECONCILE_TIMEOUT } from '../../../utils/resource-manager/constants';
import { VirtualMachinesTable } from '../../common/VirtualMachinesTable';
import { AddVirtualMachinesModal } from '../modals/AddVirtualMachinesModal';

import { ConcernsHelpers } from './ConcernsHelpers';
import { EditVmExcludeDisksModal } from './EditVmExcludeDisksModal';
import { EditVmWizardModal } from './EditVmWizardModal';
import { PostMigrationSetupHelpers } from './PostMigrationSetupHelpers';

const planVirtualMachinesListRoot = (page: Page): Locator =>
  page
    .getByTestId(PLAN_SPEC_VIRTUAL_MACHINES_LIST_TEST_ID)
    .or(page.getByTestId('plan-migration-virtual-machines-list'));

/** VirtualMachines tab for Plan Details page (flat grid, no folder hierarchy). */
export class VirtualMachinesTab extends VirtualMachinesTable {
  readonly concerns: ConcernsHelpers;
  readonly editVmExcludeDisksModal: EditVmExcludeDisksModal;
  readonly editVmWizard: EditVmWizardModal;
  readonly postMigrationSetup: PostMigrationSetupHelpers;

  constructor(page: Page) {
    super(page, planVirtualMachinesListRoot(page));
    this.concerns = new ConcernsHelpers(page);
    this.editVmExcludeDisksModal = new EditVmExcludeDisksModal(page);
    this.editVmWizard = new EditVmWizardModal(page);
    this.postMigrationSetup = new PostMigrationSetupHelpers(page);
  }

  private async dismissOpenModals(): Promise<void> {
    await this.page
      .getByTestId('edit-vm-wizard-cancel-button')
      .click({ timeout: 1000 })
      .catch(() => undefined);
    await this.page
      .getByTestId('modal-cancel-button')
      .click({ timeout: 1000 })
      .catch(() => undefined);
  }

  private get vmTable() {
    return this.page.getByRole('grid', { name: 'Virtual machines' });
  }

  get addVirtualMachinesButton() {
    return this.page.getByRole('button', { name: 'Add VMs' });
  }

  async applyFilter(filterName: string, value: string): Promise<void> {
    await this.page.getByTestId('attribute-filter-toggle').click();
    await this.page.getByRole('menuitem', { name: filterName }).click();
    await this.page.locator('[data-testid^="filter-toggle-"]').first().click();
    await this.page.getByTestId(`filter-value-${value}`).click();
    await this.page.keyboard.press('Escape');
  }

  /**
   * Applies a "primary" enum filter (e.g. "Pipeline status") which renders its own
   * always-visible toggle in the toolbar, unlike secondary filters that live behind
   * the "attribute-filter-toggle" attribute selector. `filterId` is the field's
   * `resourceFieldId` (e.g. `'status'`), matching the `filter-toggle-${filterId}` testid.
   */
  async applyPrimaryFilter(filterId: string, value: string): Promise<void> {
    await this.page.getByTestId(`filter-toggle-${filterId}`).click();
    await this.page.getByTestId(`filter-value-${value}`).click();
    await this.page.keyboard.press('Escape');
  }

  get cancelButton() {
    return this.page
      .getByTestId('edit-vm-wizard-cancel-button')
      .or(this.page.getByTestId('modal-cancel-button'));
  }

  async clearFilters(): Promise<void> {
    const btn = this.page.getByRole('button', { name: 'Clear all filters' });
    if (await btn.isVisible().catch(() => false)) {
      await btn.click();
    }
  }

  async clickAddVirtualMachines(): Promise<AddVirtualMachinesModal> {
    await this.addVirtualMachinesButton.click();
    const modal = new AddVirtualMachinesModal(this.page);
    await modal.waitForModalToOpen();
    return modal;
  }

  async collapseFirstVMDetailsRow(): Promise<void> {
    await this.page.getByRole('button', { name: 'Details' }).first().click();
    await this.page.waitForTimeout(300);
  }

  get editInstanceTypeModal() {
    return this.editVmWizard.root;
  }

  get editSharedDisksModal() {
    return this.editVmWizard.root;
  }

  /** @deprecated Use editVmMenuItem */
  get editTargetNameMenuItem() {
    return this.editVmMenuItem;
  }

  get editTargetPowerStateModal() {
    return this.editVmWizard.root;
  }

  get editVmMenuItem() {
    return this.page.getByTestId('edit-vm-menu-item');
  }

  async expandFilters(): Promise<void> {
    const btn = this.page.getByRole('button', { name: 'Show Filters' });
    if (await btn.isVisible()) {
      await btn.click();
    }
  }

  async expandFirstVMDetailsRow(): Promise<void> {
    const btn = this.page.getByRole('button', { name: 'Details' }).first();
    await expect(btn).toBeVisible();
    await btn.click();
    await this.page.waitForTimeout(300);
  }

  override async getFirstVMName(): Promise<string> {
    await this.vmTable.waitFor({ state: 'visible' });
    const bodyRowgroup = this.vmTable.getByRole('rowgroup').nth(1);
    const firstRow = bodyRowgroup.getByRole('row').first();
    const nameCell = firstRow.getByRole('gridcell').nth(2);
    const vmName = await nameCell.textContent();
    return vmName?.trim() ?? '';
  }

  async getRowCount(): Promise<number> {
    const paginationNav = this.rootLocator.getByRole('navigation', { name: 'Pagination' }).first();

    if (await paginationNav.isVisible().catch(() => false)) {
      const paginationArea = paginationNav.locator('..');
      const text = await paginationArea.textContent();
      const match = text?.match(/of\s+(?<total>\d+)/u);

      if (match?.groups?.total) {
        return Number.parseInt(match.groups.total, 10);
      }
    }

    return this.vmTable.getByRole('rowgroup').nth(1).getByRole('row').count();
  }

  async getTableCell(rowColumnName: string, rowValue: string, targetColumnName: string) {
    return this.table.getCell(rowColumnName, rowValue, targetColumnName);
  }

  getVMActionsMenu(vmName: string) {
    return this.table.getRow({ Name: vmName }).getByTestId('vm-actions-menu-toggle');
  }

  async getVmInspectionStatus(vmName: string): Promise<string> {
    const cell = await this.table.getCell('Name', vmName, 'Inspection status');
    return (await cell.textContent())?.trim() ?? '';
  }
  async getVMInstanceType(vmName: string): Promise<string> {
    const cell = await this.table.getCell('Name', vmName, 'Instance type');
    return (await cell.textContent())?.trim() ?? '';
  }

  async getVMPowerState(vmName: string): Promise<string> {
    const cell = await this.table.getCell('Name', vmName, 'Target power state');
    return (await cell.textContent())?.trim() ?? '';
  }

  getVmRow(vmName: string): Locator {
    return this.vmTable.getByRole('row', { exact: false, name: vmName });
  }

  async getVMSharedDisks(vmName: string): Promise<string> {
    const cell = await this.table.getCell('Name', vmName, 'Shared disks');
    return (await cell.textContent())?.trim() ?? '';
  }

  get instanceTypeModalSaveButton() {
    return this.editVmWizard.nextButton;
  }

  get instanceTypeModalSelect() {
    return this.page.getByTestId('instance-type-select');
  }

  async navigateToVirtualMachinesTab(): Promise<void> {
    await this.page.locator('[data-test-id="horizontal-link-Virtual machines"]').click();
    await this.page.waitForURL((url) => url.toString().endsWith('/vms'));
    await expect(planVirtualMachinesListRoot(this.page)).toBeVisible({
      timeout: K8S_RECONCILE_TIMEOUT,
    });
    await this.table.waitForTableLoad();
  }

  async openDisksWizardStep(vmName: string): Promise<void> {
    await this.openEditVmWizard(vmName);
    await this.editVmWizard.nextButton.click();
    await this.editVmExcludeDisksModal.disksStep.waitFor({ state: 'visible' });
  }

  async openEditVmWizard(vmName: string): Promise<void> {
    await this.dismissOpenModals();
    await this.getVMActionsMenu(vmName).click();
    const menuItem = this.editVmMenuItem;
    await expect(menuItem).not.toHaveClass(/pf-m-disabled/u, { timeout: K8S_RECONCILE_TIMEOUT });
    await menuItem.click();
    await this.editVmWizard.root.waitFor({ state: 'visible' });
    await this.editVmWizard.generalStep.waitFor({ state: 'visible' });
  }

  async openExcludeDisksDialog(vmName: string): Promise<EditVmExcludeDisksModal> {
    await this.openDisksWizardStep(vmName);
    return this.editVmExcludeDisksModal;
  }

  async openInstanceTypeDialog(vmName: string): Promise<void> {
    await this.openEditVmWizard(vmName);
  }

  async openPerVmCutoverKebab(): Promise<void> {
    const kebab = this.perVmCutoverKebab.first();
    await expect(kebab).toBeVisible();
    await kebab.click();
  }

  async openPerVmCutoverModal(): Promise<void> {
    await this.openPerVmCutoverKebab();
    await expect(this.perVmCutoverEditItem).toBeVisible();
    await this.perVmCutoverEditItem.click();
  }

  async openPowerStateDialog(vmName: string): Promise<void> {
    await this.openEditVmWizard(vmName);
  }

  async openRenameDialog(vmName: string): Promise<void> {
    await this.openEditVmWizard(vmName);
    await this.renameTargetNameInput.waitFor({ state: 'visible' });
    await this.renameTargetNameInput.focus();
  }

  async openSharedDisksDialog(vmName: string): Promise<void> {
    await this.openDisksWizardStep(vmName);
  }

  get perVmCutoverEditItem() {
    return this.page.getByTestId('edit-vm-cutover-item');
  }

  get perVmCutoverKebab() {
    return this.page.getByTestId('vm-cutover-modal-toggle');
  }

  get powerStateModalSaveButton() {
    return this.editVmWizard.nextButton;
  }

  get powerStateModalSelect() {
    return this.editTargetPowerStateModal.getByTestId('target-power-state-select');
  }

  get powerStateOptionAuto() {
    return this.page.getByRole('option', { exact: true, name: 'Retain source VM power state' });
  }

  get powerStateOptionInherit() {
    return this.page.getByTestId('power-state-option-inherit');
  }

  get powerStateOptionOff() {
    return this.page.getByRole('option', { exact: true, name: 'Powered off' });
  }

  get powerStateOptionOn() {
    return this.page.getByRole('option', { exact: true, name: 'Powered on' });
  }

  get renameTargetNameInput() {
    return this.page.getByTestId('vm-target-name-input');
  }
  async renameVM(sourceName: string, targetName: string): Promise<void> {
    await this.search(sourceName);
    const vmRow = this.table.getRow({ Name: sourceName });
    await expect(vmRow).toBeVisible({ timeout: 2000 });
    await this.openEditVmWizard(sourceName);
    await this.renameTargetNameInput.fill(targetName);
    await this.saveEditVmWizard();
    await expect(this.editVmWizard.root).not.toBeVisible();
    await this.page.waitForLoadState('domcontentloaded');

    await this.search(sourceName);
    await this.verifyRowIsVisible({ Name: sourceName });
    await this.dismissOpenModals();
    await this.openEditVmWizard(sourceName);
    await expect(this.renameTargetNameInput).toHaveValue(targetName);
    await this.cancelButton.click();
    await this.clearAllFilters();
  }
  get saveButton() {
    return this.editVmWizard.nextButton;
  }
  async saveEditVmWizard(): Promise<void> {
    await this.editVmWizard.advanceToReviewStep();
    await this.editVmWizard.save();
  }
  async selectVirtualMachine(vmName: string): Promise<void> {
    await this.table.selectRow({ Name: vmName });
  }

  get sharedDisksModalSaveButton() {
    return this.editVmWizard.nextButton;
  }

  get sharedDisksOptionDisabled() {
    return this.page.getByTestId('shared-disks-option-disabled');
  }

  get sharedDisksOptionEnabled() {
    return this.page.getByTestId('shared-disks-option-enabled');
  }

  get sharedDisksOptionInherit() {
    return this.page.getByTestId('shared-disks-option-inherit');
  }
  override async sortByColumn(columnName: string): Promise<void> {
    const columnHeader = this.vmTable
      .getByRole('columnheader')
      .getByRole('button', { exact: true, name: columnName });
    await columnHeader.click();
    await expect(columnHeader.locator('[class*="sort-indicator"], .pf-v5-c-table__sort-indicator'))
      .toBeVisible()
      .catch(() => undefined);
  }
  async sortByConcerns(): Promise<void> {
    await this.page.getByTestId('concerns-column-header').click();
  }

  get validationErrorMessage() {
    return this.page.getByTestId('form-helper-text-error');
  }

  async verifyAddVirtualMachinesButtonDisabled(): Promise<void> {
    await expect(this.addVirtualMachinesButton).toBeDisabled();
  }

  async verifyAddVirtualMachinesButtonEnabled(): Promise<void> {
    await expect(this.addVirtualMachinesButton).toBeEnabled();
  }

  async verifyFilteredRowsHaveInspectionStatus(
    expectedDisplayStatus: string,
    timeout = 60000,
  ): Promise<void> {
    const bodyRowgroup = this.vmTable.getByRole('rowgroup').nth(1);
    const rows = bodyRowgroup.getByRole('row');
    const rowCount = await rows.count();
    expect(rowCount).toBeGreaterThan(0);
    for (let i = 0; i < rowCount; i += 1) {
      await expect(rows.nth(i).getByText(expectedDisplayStatus)).toBeVisible({ timeout });
    }
  }

  async verifyFilterOptionExists(filterName: string): Promise<void> {
    await this.page.getByTestId('attribute-filter-toggle').click();
    await expect(this.page.getByRole('menuitem', { name: filterName })).toBeVisible();
    await this.page.keyboard.press('Escape');
  }

  async verifyFilterValues(filterName: string, expectedValues?: string[]): Promise<void> {
    await this.page.getByTestId('attribute-filter-toggle').click();
    await this.page.getByRole('menuitem', { name: filterName }).click();
    await this.page.locator('[data-testid^="filter-toggle-"]').first().click();
    if (expectedValues) {
      for (const value of expectedValues) {
        await expect(this.page.getByRole('menuitem', { name: value })).toBeVisible();
      }
    } else {
      expect(await this.page.getByRole('menuitem').count()).toBeGreaterThan(0);
    }
    await this.page.keyboard.press('Escape');
  }

  /** See `applyPrimaryFilter` for why primary filters need their own verification helper. */
  async verifyPrimaryFilterValues(filterId: string, expectedValues: string[]): Promise<void> {
    await this.page.getByTestId(`filter-toggle-${filterId}`).click();
    for (const value of expectedValues) {
      await expect(this.page.getByTestId(`filter-value-${value}`)).toBeVisible();
    }
    await this.page.keyboard.press('Escape');
  }

  async verifyVirtualMachinesTab(planData: PlanTestData): Promise<void> {
    await this.table.waitForTableLoad();
    for (const vm of planData.virtualMachines ?? []) {
      if (vm.sourceName) {
        await this.verifyRowIsVisible({ Name: vm.sourceName });
      }
    }
  }

  async waitForVMInstanceType(vmName: string, expected: string): Promise<void> {
    const cell = await this.table.getCell('Name', vmName, 'Instance type');
    await expect(cell).toHaveText(expected);
  }

  async waitForVMPowerState(vmName: string, expectedPowerState: string): Promise<void> {
    const powerStateCell = await this.table.getCell('Name', vmName, 'Target power state');
    await expect(powerStateCell).toHaveText(expectedPowerState);
  }

  async waitForVMSharedDisks(vmName: string, expectedText: string): Promise<void> {
    const cell = await this.table.getCell('Name', vmName, 'Shared disks');
    await expect(cell).toHaveText(expectedText);
  }
}
