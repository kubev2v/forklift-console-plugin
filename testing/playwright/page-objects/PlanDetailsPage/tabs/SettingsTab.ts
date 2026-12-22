import { expect, type Locator, type Page } from '@playwright/test';

import { NavigationHelper } from '../../../utils/NavigationHelper';
import {
  selectPriorityClassByName,
  selectPriorityClassPreferHigh,
} from '../../../utils/selectPriorityClass';
import { prepareConsolePage } from '../../../utils/utils';
import { V5_1_0 } from '../../../utils/version/constants';
import { isVersionAtLeast } from '../../../utils/version/version';

import { DetailsTab } from './DetailsTab';

const PLAN_SETTINGS_SIDE_NAV_IDS = ['guest', 'transfer', 'naming', 'target', 'convertor'] as const;

export type PlanSettingsSectionId = (typeof PLAN_SETTINGS_SIDE_NAV_IDS)[number];

const PLAN_SETTINGS_LABELS: Record<PlanSettingsSectionId, string> = {
  convertor: 'Convertor pods',
  guest: 'Guest conversion',
  naming: 'Naming',
  target: 'Target VM',
  transfer: 'Transfer and network',
};

const PLAN_SETTINGS_SECTION_DETAILS: Record<
  PlanSettingsSectionId,
  { description: string; title: string }
> = {
  convertor: {
    description: 'Labels and scheduling for virt-v2v convertor pods',
    title: 'Convertor pods',
  },
  guest: {
    description: 'Disk and guest conversion options applied during virt-v2v',
    title: 'Guest conversion',
  },
  naming: {
    description: 'Templates used when naming resources created during migration',
    title: 'Naming',
  },
  target: {
    description: 'Power state and placement applied to migrated virtual machines',
    title: 'Target VM',
  },
  transfer: {
    description: 'How migration data moves and how guest networking is preserved',
    title: 'Transfer and network',
  },
};

/** Settings tab — plan-level settings with category side nav. */
export class SettingsTab extends DetailsTab {
  private readonly nav: NavigationHelper;

  constructor(page: Page) {
    super(page);
    this.nav = new NavigationHelper(page);
  }

  get errorState(): Locator {
    return this.page.getByText('Unable to load plan settings');
  }

  async expectSideNavOrder(
    expectedIds: readonly PlanSettingsSectionId[] = PLAN_SETTINGS_SIDE_NAV_IDS,
  ): Promise<void> {
    const items = this.sideNavItems;
    await expect(items).toHaveCount(expectedIds.length);
    for (let i = 0; i < expectedIds.length; i += 1) {
      await expect(items.nth(i)).toContainText(PLAN_SETTINGS_LABELS[expectedIds[i]]);
      await expect(items.nth(i)).toHaveAttribute('id', `plan-settings-nav-${expectedIds[i]}`);
    }
  }

  async navigateToConvertorSection(): Promise<void> {
    await this.navigateToSettingsTab();
    await this.selectSettingsSection('convertor');
  }

  async navigateToGuestSection(): Promise<void> {
    await this.navigateToSettingsTab();
    await this.selectSettingsSection('guest');
  }

  async navigateToSettings(
    planName: string,
    namespace: string,
    query?: Record<string, string>,
  ): Promise<void> {
    const params = new URLSearchParams();
    if (query) {
      for (const [key, value] of Object.entries(query)) {
        params.set(key, value);
      }
    }
    const baseUrl = this.nav.buildK8sUrl({
      name: planName,
      namespace,
      resource: 'Plan',
      tab: 'settings',
    });
    const queryString = params.toString();
    const url = queryString ? `${baseUrl}?${queryString}` : baseUrl;
    await this.page.goto(url);
    await this.page.waitForLoadState('domcontentloaded');
    await prepareConsolePage(this.page);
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

  get pageContainer(): Locator {
    return this.page.getByTestId('plan-settings-page');
  }

  async saveOffloadPriorityClassModal(): Promise<void> {
    await this.page.getByTestId('modal-confirm-button').click();
    await expect(this.page.getByRole('dialog', { name: 'Edit priority class' })).not.toBeVisible();
  }

  section(sectionId: PlanSettingsSectionId): Locator {
    return this.page.getByTestId(`plan-settings-section-${sectionId}`);
  }

  sectionDescription(sectionId: PlanSettingsSectionId): Locator {
    return this.page.getByTestId(`plan-settings-section-${sectionId}-description`);
  }

  sectionTitle(sectionId: PlanSettingsSectionId): Locator {
    return this.page.getByTestId(`plan-settings-section-${sectionId}-title`);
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

  get sideNav(): Locator {
    return this.page.locator('.forklift-plan-settings__nav');
  }

  sideNavItem(sectionId: PlanSettingsSectionId): Locator {
    return this.page.locator(`#plan-settings-nav-${sectionId}`);
  }

  get sideNavItems(): Locator {
    return this.page.locator('.forklift-plan-settings__nav [id^="plan-settings-nav-"]');
  }

  targetVMPowerStateDetailItem(): Locator {
    return this.page.getByTestId('target-vm-power-state-detail-item');
  }

  async verifyOffloadPriorityClassSetting(expected: string): Promise<void> {
    await expect(this.offloadPriorityClassDetailItem()).toContainText(expected);
  }

  async verifySectionContent(sectionId: PlanSettingsSectionId): Promise<void> {
    const details = PLAN_SETTINGS_SECTION_DETAILS[sectionId];
    await expect(this.sectionTitle(sectionId)).toContainText(details.title);
    await expect(this.sectionDescription(sectionId)).toContainText(details.description);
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
