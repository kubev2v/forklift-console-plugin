import { expect, type Locator } from '@playwright/test';

import {
  selectPriorityClassByName,
  selectPriorityClassPreferHigh,
} from '../../../utils/selectPriorityClass';
import { V5_1_0 } from '../../../utils/version/constants';
import { isVersionAtLeast } from '../../../utils/version/version';

import { DetailsTab } from './DetailsTab';

/** Settings tab — plan-level settings with category side nav. */
export class SettingsTab extends DetailsTab {
  async navigateToConvertorSection(): Promise<void> {
    await this.navigateToSettingsTab();
    await this.selectSettingsSection('convertor');
  }

  async navigateToGuestSection(): Promise<void> {
    await this.navigateToSettingsTab();
    await this.selectSettingsSection('guest');
  }

  async navigateToSettingsTab(): Promise<void> {
    if (!isVersionAtLeast(V5_1_0)) {
      await this.navigateToDetailsTab();
      return;
    }

    const settingsLink = this.page
      .locator('[data-test-id="horizontal-link-Settings"]')
      .or(this.page.getByRole('tab', { name: 'Settings' }));
    await settingsLink.click();
    await expect(this.page.getByTestId('plan-settings-page')).toBeVisible();
  }

  async navigateToTargetVmSection(): Promise<void> {
    await this.navigateToSettingsTab();
    await this.selectSettingsSection('target');
  }

  async navigateToTransferSection(): Promise<void> {
    await this.navigateToSettingsTab();
    await this.selectSettingsSection('transfer');
  }

  offloadPriorityClassDetailItem(): Locator {
    return this.page.getByTestId('offload-populator-priority-class-detail-item');
  }

  async openOffloadPriorityClassEditModal(): Promise<void> {
    await this.offloadPriorityClassDetailItem().locator('button').click();
    await expect(this.page.getByRole('dialog', { name: 'Edit priority class' })).toBeVisible();
  }

  async saveOffloadPriorityClassModal(): Promise<void> {
    await this.page.getByTestId('modal-confirm-button').click();
    await expect(this.page.getByRole('dialog', { name: 'Edit priority class' })).not.toBeVisible();
  }

  async selectOffloadPriorityClassInModal(value: string): Promise<void> {
    await selectPriorityClassByName(this.page, value);
  }

  async selectOffloadPriorityClassPreferHighInModal(): Promise<string> {
    return selectPriorityClassPreferHigh(this.page);
  }

  async selectSettingsSection(sectionId: string): Promise<void> {
    if (!isVersionAtLeast(V5_1_0)) {
      return;
    }

    await this.page.locator(`#plan-settings-nav-${sectionId}`).click();
    await expect(this.page.getByTestId(`plan-settings-section-${sectionId}`)).toBeVisible();
  }

  targetVMPowerStateDetailItem(): Locator {
    return this.page.getByTestId('target-vm-power-state-detail-item');
  }

  async verifyOffloadPriorityClassSetting(expected: string): Promise<void> {
    await expect(this.offloadPriorityClassDetailItem()).toContainText(expected);
  }

  async verifyTargetPowerStateSetting(targetPowerState: 'auto' | 'off' | 'on'): Promise<void> {
    const labels: Record<'auto' | 'off' | 'on', string> = {
      auto: 'Retain source VM power state',
      off: 'Powered off',
      on: 'Powered on',
    };
    await this.navigateToTargetVmSection();
    await expect(this.targetVMPowerState(labels[targetPowerState])).toBeVisible();
  }
}
