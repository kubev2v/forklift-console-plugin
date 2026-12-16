import { expect, type Locator, type Page } from '@playwright/test';

import type { PlanTestData } from '../../../types/test-data';
import { isEmpty } from '../../../utils/utils';

export class AdditionalSettingsStep {
  private readonly page: Page;
  readonly existingSecretRadio: Locator;
  readonly luksSecretSelect: Locator;
  readonly newPassphrasesRadio: Locator;
  readonly powerStateOptionAuto: Locator;
  readonly powerStateOptionOff: Locator;
  readonly powerStateOptionOn: Locator;
  readonly targetPowerStateSelect: Locator;
  readonly useNbdeClevisCheckbox: Locator;

  constructor(page: Page) {
    this.page = page;
    this.targetPowerStateSelect = page.getByTestId('target-power-state-select');
    this.powerStateOptionAuto = page.getByTestId('power-state-option-auto');
    this.powerStateOptionOn = page.getByTestId('power-state-option-on');
    this.powerStateOptionOff = page.getByTestId('power-state-option-off');
    this.useNbdeClevisCheckbox = page.getByTestId('use-nbde-clevis-checkbox');
    this.existingSecretRadio = page.getByTestId('use-existing-luks-secret-radio');
    this.newPassphrasesRadio = page.getByTestId('use-new-passphrases-radio');
    this.luksSecretSelect = page.getByTestId('luks-secret-select');
  }

  async fillAndComplete(
    additionalPlanSettings: PlanTestData['additionalPlanSettings'],
  ): Promise<void> {
    if (additionalPlanSettings?.targetPowerState) {
      await this.targetPowerStateSelect.click();
      await this.powerStateOption(additionalPlanSettings.targetPowerState).click();
    }
    if (additionalPlanSettings?.useNbdeClevis) {
      await this.useNbdeClevisCheckbox.check();
    }
    if (additionalPlanSettings?.existingLUKSSecretName) {
      await this.selectExistingLUKSSecret(additionalPlanSettings.existingLUKSSecretName);
    }
    if (additionalPlanSettings?.instanceTypes && !isEmpty(additionalPlanSettings.instanceTypes)) {
      for (const [vmName, label] of Object.entries(additionalPlanSettings.instanceTypes)) {
        await this.selectInstanceTypeByLabel(vmName, label);
      }
    }
    if (additionalPlanSettings?.preserveStaticIPs === false) {
      await this.page.getByRole('checkbox', { name: 'Preserve static IPs' }).uncheck();
    }
  }

  instanceTypeSelectToggle(vmName: string): Locator {
    return this.page
      .locator('.instance-type-field__vm-name', { hasText: vmName })
      .locator('..')
      .locator('[data-testid^="instance-type-select-"]');
  }

  get instanceTypesSection(): Locator {
    return this.page.locator('[data-testid^="instance-type-select-"]').first();
  }

  // Offload populator priority class — only visible when showOffloadPriorityClass
  // (vSphere + copyOffload). Uses the same PF Select as the edit modal.
  offloadPriorityClassSelect(): Locator {
    return this.page.getByTestId('offload-populator-priority-class-select');
  }

  powerStateOption(state: 'on' | 'off' | 'auto'): Locator {
    return this.page.getByTestId(`power-state-option-${state}`);
  }

  async selectExistingLUKSSecret(secretName: string): Promise<void> {
    await this.existingSecretRadio.click();
    await this.luksSecretSelect.click();
    await this.page.getByRole('option', { exact: true, name: secretName }).click();
  }

  async selectInstanceTypeByLabel(vmName: string, optionLabel: string): Promise<void> {
    const toggle = this.instanceTypeSelectToggle(vmName);
    await expect(toggle).toBeEnabled({ timeout: 120_000 });
    await toggle.click();
    await this.page.getByRole('option', { exact: true, name: optionLabel }).click();
  }

  async selectNoneInstanceType(vmName: string): Promise<void> {
    const toggle = this.instanceTypeSelectToggle(vmName);
    await expect(toggle).toBeEnabled({ timeout: 120_000 });
    await toggle.click();
    await this.page.getByRole('option', { name: /^None/u }).click();
  }

  /**
   * Picks the n-th cluster instance type option (0 = first non-None) and returns its label.
   */
  async selectNonNoneInstanceTypeByIndex(vmName: string, index: number): Promise<string> {
    const toggle = this.instanceTypeSelectToggle(vmName);
    await expect(toggle).toBeEnabled({ timeout: 120_000 });
    await toggle.click();
    const listbox = this.page.getByRole('listbox');
    await expect(listbox).toBeVisible();
    const options = listbox.getByRole('option');
    let nonNoneOrdinal = 0;
    const count = await options.count();

    for (let i = 0; i < count; i += 1) {
      const opt = options.nth(i);
      const name = (await opt.innerText()).split('\n')[0]?.trim() ?? '';

      if (name !== 'None') {
        if (nonNoneOrdinal === index) {
          await opt.click();
          return name;
        }

        nonNoneOrdinal += 1;
      }
    }

    throw new Error(`No non-None instance type at index ${index} for VM "${vmName}"`);
  }

  async selectOffloadPriorityClass(value: string): Promise<void> {
    const toggle = this.offloadPriorityClassSelect();
    await expect(toggle).toBeEnabled();
    await toggle.click();
    const listbox = this.page.getByRole('listbox');
    await expect(listbox).toBeVisible();
    await this.page.getByRole('option', { exact: true, name: value }).click();
    await expect(listbox).not.toBeVisible();
  }

  /**
   * Opens the priority class menu, picks high-priority if present else the
   * first real class, and returns the chosen name.
   */
  async selectOffloadPriorityClassPreferHigh(): Promise<string> {
    const toggle = this.offloadPriorityClassSelect();
    await toggle.click();
    await expect(this.page.getByRole('listbox')).toBeVisible();
    const hasHighPriority = await this.page
      .getByRole('option', { exact: true, name: 'high-priority' })
      .count();
    if (hasHighPriority > 0) {
      await this.page.getByRole('option', { exact: true, name: 'high-priority' }).click();
      await expect(this.page.getByRole('listbox')).not.toBeVisible();
      return 'high-priority';
    }
    const opt = this.page.getByRole('option').nth(1);
    const name = (await opt.innerText()).split('\n')[0]?.trim() ?? '';
    await opt.click();
    await expect(this.page.getByRole('listbox')).not.toBeVisible();
    return name;
  }

  async verifyInstanceTypeDropdownCount(expected: number): Promise<void> {
    await expect(this.page.locator('[data-testid^="instance-type-select-"]')).toHaveCount(expected);
  }

  async verifyNbdeHidesLuksRadios(): Promise<void> {
    await this.useNbdeClevisCheckbox.check();
    await expect(this.existingSecretRadio).toBeHidden();
    await expect(this.newPassphrasesRadio).toBeHidden();
    await this.useNbdeClevisCheckbox.uncheck();
    await expect(this.existingSecretRadio).toBeVisible();
    await expect(this.newPassphrasesRadio).toBeVisible();
  }

  async verifyOffloadPriorityClassOptionCountAtLeast(minCount: number): Promise<void> {
    const toggle = this.offloadPriorityClassSelect();
    await toggle.click();
    await expect(this.page.getByRole('listbox')).toBeVisible();
    const count = await this.page.getByRole('option').count();
    expect(count).toBeGreaterThanOrEqual(minCount);
    // Verify Cluster default option is present, then close.
    await expect(
      this.page.getByRole('option', { exact: true, name: 'Cluster default' }),
    ).toBeVisible();
    await this.page.keyboard.press('Escape');
    await expect(this.page.getByRole('listbox')).not.toBeVisible();
  }

  async verifyOffloadPriorityClassVisible(): Promise<void> {
    await expect(this.offloadPriorityClassSelect()).toBeVisible();
    await expect(this.offloadPriorityClassSelect()).toContainText('Cluster default');
  }

  async verifyStepVisible(): Promise<void> {
    await expect(this.page.getByRole('heading', { name: 'Other settings' })).toBeVisible();
  }
}
