import { expect, type Page } from '@playwright/test';

import { K8S_RECONCILE_TIMEOUT } from '../../../utils/resource-manager/constants';

/**
 * Page object for the per-VM Cutover modal (VmCutoverMigrationModal → CutoverMigrationModal).
 *
 * Selector oracle: src/plans/components/CutoverModal/CutoverMigrationModal.tsx
 * + src/plans/details/tabs/VirtualMachines/components/VmCutover/VmCutoverMigrationModal.tsx
 * + live qemtv-09 retake: docs/test-report-mtv-6897-per-vm-cutover.md (Fig 3a–3d, Report #2).
 */
export class VmCutoverModal {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  get asapRadio() {
    return this.page.getByTestId('cutover-mode-asap');
  }

  get cancelButton() {
    return this.page.getByRole('button', { name: 'Cancel' });
  }

  get inheritRadio() {
    return this.page.getByTestId('cutover-mode-inherit');
  }

  async isScheduledFieldsVisible(): Promise<boolean> {
    return this.page
      .getByPlaceholder('YYYY-MM-DD')
      .isVisible()
      .catch(() => false);
  }

  get removeCutoverButton() {
    return this.page.getByRole('button', { name: 'Remove cutover' });
  }

  get root() {
    return this.page.getByRole('dialog').first();
  }

  get scheduledRadio() {
    return this.page.getByTestId('cutover-mode-scheduled');
  }

  get setCutoverButton() {
    return this.page.getByRole('button', { name: 'Set cutover' });
  }

  async waitForClosed(): Promise<void> {
    await expect(this.root).not.toBeVisible({ timeout: K8S_RECONCILE_TIMEOUT });
  }

  async waitForOpen(): Promise<void> {
    await expect(this.root).toBeVisible({ timeout: K8S_RECONCILE_TIMEOUT });
    await expect(
      this.page.getByRole('heading', { name: /schedule cutover|edit cutover/iu }),
    ).toBeVisible();
  }
}
