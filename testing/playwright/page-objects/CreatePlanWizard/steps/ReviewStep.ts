import { expect, type Locator, type Page } from '@playwright/test';

import { HookSource } from '../../../types/enums';
import type {
  CustomizationScriptsTestData,
  HookConfig,
  NetworkMap,
  PlanTestData,
  StorageMap,
} from '../../../types/test-data';
import { isEmpty } from '../../../utils/utils';
import { V2_11_0, V2_12_0 } from '../../../utils/version/constants';
import { isVersionAtLeast } from '../../../utils/version/version';

export class ReviewStep {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  private async verifyHookFields(hookType: 'pre' | 'post', hookConfig?: HookConfig): Promise<void> {
    const prefix = `review-${hookType}-migration-hook`;
    const enabledLocator = this.page.getByTestId(`${prefix}-enabled`);

    await expect(enabledLocator).toBeVisible();

    if (!hookConfig) {
      return;
    }

    const expectedEnabled = hookConfig.enabled ? 'True' : 'False';
    await expect(enabledLocator).toHaveText(expectedEnabled);

    if (hookConfig.enabled) {
      if (hookConfig.hookRunnerImage) {
        await expect(this.page.getByTestId(`${prefix}-runner-image`)).toHaveText(
          hookConfig.hookRunnerImage,
        );
      }

      if (hookConfig.serviceAccount) {
        await expect(this.page.getByTestId(`${prefix}-service-account`)).toHaveText(
          hookConfig.serviceAccount,
        );
      }

      const playbookLocator = this.page.getByTestId(`${prefix}-ansible-playbook`);
      await expect(playbookLocator).toBeVisible();

      if (hookConfig.ansiblePlaybook) {
        await expect(playbookLocator).toContainText(hookConfig.ansiblePlaybook);
      }
    }
  }

  async clickEditStepInSection(
    sectionName:
      | 'General'
      | 'Virtual machines'
      | 'Network map'
      | 'Storage map'
      | 'Migration type'
      | 'Other settings'
      | 'Customization scripts'
      | 'Hooks',
  ): Promise<void> {
    const sectionMap = {
      'Customization scripts': 'review-custom-scripts-section',
      General: 'review-general-section',
      Hooks: 'review-hooks-section',
      'Migration type': 'review-migration-type-section',
      'Network map': 'review-network-map-section',
      'Other settings': 'review-other-settings-section',
      'Storage map': 'review-storage-map-section',
      'Virtual machines': 'review-virtual-machines-section',
    };

    const section = this.page.getByTestId(sectionMap[sectionName]);
    await section.getByRole('button', { name: 'Edit step' }).click();
  }

  get storageMapSection(): Locator {
    return this.page.getByTestId('review-storage-map-section');
  }

  async verifyAllSections(planData: PlanTestData): Promise<void> {
    await this.verifyGeneralSection(planData);
    await this.verifyVirtualMachinesSection();
    await this.verifyNetworkMapSection(planData.networkMap);
    await this.verifyStorageMapSection(planData.storageMap);
    await this.verifyMigrationTypeSection();
    await this.verifyOtherSettingsSection(planData.additionalPlanSettings);
    if (isVersionAtLeast(V2_12_0)) {
      await this.verifyCustomScriptsSection(planData.customizationScripts);
      await this.verifyHooksSection();
    } else {
      await this.verifyHooksSectionLegacy();
    }
  }

  async verifyCustomScriptsSection(config?: CustomizationScriptsTestData): Promise<void> {
    const section = this.page.getByTestId('review-custom-scripts-section');
    await expect(section).toBeVisible();

    if (!config) {
      return;
    }

    if (config.mode === 'existing') {
      const configMapField = this.page.getByTestId('review-custom-scripts-configmap');
      await expect(configMapField).toBeVisible();
      await expect(configMapField).toContainText(config.configMapName);
      return;
    }

    const scriptsList = this.page.getByTestId('review-custom-scripts-list');
    await expect(scriptsList).toBeVisible();

    for (const script of config.scripts) {
      await expect(scriptsList).toContainText(script.name);
    }
  }

  async verifyGeneralSection(expectedData: PlanTestData): Promise<void> {
    await expect(this.page.getByTestId('review-general-section')).toBeVisible();
    await expect(this.page.getByTestId('review-plan-name')).toContainText(expectedData.planName);
    await expect(this.page.getByTestId('review-plan-project')).toContainText(
      expectedData.planProject,
    );
    if (expectedData.description && isVersionAtLeast(V2_11_0)) {
      await expect(this.page.getByTestId('review-plan-description')).toContainText(
        expectedData.description,
      );
    }
    await expect(this.page.getByTestId('review-source-provider')).toContainText(
      expectedData.sourceProvider,
    );
    await expect(this.page.getByTestId('review-target-provider')).toContainText(
      expectedData.targetProvider,
    );
    await expect(this.page.getByTestId('review-target-project')).toContainText(
      expectedData.targetProject.name,
    );
  }

  async verifyHooksSection(
    hookSource: HookSource = HookSource.NONE,
    preHook?: HookConfig,
    postHook?: HookConfig,
  ): Promise<void> {
    await expect(this.page.getByTestId('review-hooks-section')).toBeVisible();

    const hookSourceLocator = this.page.getByTestId('review-hook-source');

    if (hookSource === HookSource.NONE) {
      await expect(hookSourceLocator).toHaveText('No hooks configured');
      return;
    }

    if (hookSource === HookSource.AAP) {
      await expect(hookSourceLocator).toHaveText('Ansible Automation Platform');
      return;
    }

    await this.verifyHookFields('pre', preHook);
    await this.verifyHookFields('post', postHook);
  }

  async verifyHooksSectionLegacy(): Promise<void> {
    await expect(this.page.getByTestId('review-hooks-section')).toBeVisible();
    await expect(this.page.getByTestId('review-pre-migration-hook-enabled')).toBeVisible();
    await expect(this.page.getByTestId('review-post-migration-hook-enabled')).toBeVisible();
  }

  async verifyMigrationTypeSection(): Promise<void> {
    await expect(this.page.getByTestId('review-migration-type-section')).toBeVisible();
    await expect(this.page.getByTestId('review-migration-type')).toBeVisible();
  }

  async verifyMigrationTypeValue(expectedLabel: string): Promise<void> {
    await expect(this.page.getByTestId('review-migration-type')).toHaveText(expectedLabel);
  }

  async verifyNetworkMapSection(expectedNetworkMap: NetworkMap): Promise<void> {
    const section = this.page.getByTestId('review-network-map-section');
    await expect(section).toBeVisible();

    if (expectedNetworkMap?.name) {
      if (isVersionAtLeast(V2_11_0)) {
        const testId = expectedNetworkMap.isPreexisting
          ? 'review-network-map'
          : 'review-network-map-name';
        await expect(section.getByTestId(testId)).toContainText(expectedNetworkMap.name);
      } else {
        await expect(
          section.locator('.pf-v5-c-description-list__group', { hasText: 'Network map name' }),
        ).toContainText(expectedNetworkMap.name);
      }
    }
  }

  async verifyOffloadPriorityClassInReview(expectedName: string): Promise<void> {
    await expect(this.page.getByTestId('review-other-settings-section')).toBeVisible();
    await expect(this.page.getByTestId('review-offload-populator-priority-class')).toHaveText(
      expectedName,
    );
  }

  async verifyOtherSettingsSection(
    additionalPlanSettings: PlanTestData['additionalPlanSettings'],
  ): Promise<void> {
    await expect(this.page.getByTestId('review-other-settings-section')).toBeVisible();
    await expect(this.page.getByTestId('review-transfer-network')).toBeVisible();

    if (additionalPlanSettings?.targetPowerState) {
      // Map power state values to their user-visible labels
      const powerStateLabels: Record<string, string> = {
        auto: 'Auto (Power on after migration)',
        off: 'Powered off',
        on: 'Powered on',
      };
      const expectedLabel = powerStateLabels[additionalPlanSettings.targetPowerState];

      await expect(this.page.getByTestId('review-target-power-state')).toHaveText(expectedLabel);
    }

    if (additionalPlanSettings?.existingLUKSSecretName) {
      await expect(this.page.getByTestId('review-existing-luks-secret')).toHaveText(
        additionalPlanSettings.existingLUKSSecretName,
      );
    }

    const instanceTypes = additionalPlanSettings?.instanceTypes;
    if (instanceTypes && !isEmpty(Object.keys(instanceTypes))) {
      const reviewBlock = this.page.getByTestId('review-instance-types');

      for (const [vmName, label] of Object.entries(instanceTypes)) {
        await expect(reviewBlock).toContainText(`${vmName}: ${label}`);
      }
    }
  }

  async verifyPreserveStaticIPs(enabled: boolean): Promise<void> {
    const expected = enabled ? 'Enabled' : 'Disabled';
    await expect(this.page.getByTestId('review-preserve-static-ips')).toHaveText(expected);
  }

  async verifyReviewStep(planData: PlanTestData): Promise<void> {
    await this.verifyStepVisible();
    await this.verifyAllSections(planData);
  }

  async verifySharedDisks(enabled: boolean): Promise<void> {
    const expected = enabled ? 'Enabled' : 'Disabled';
    await expect(this.page.getByTestId('review-shared-disks')).toHaveText(expected);
  }

  async verifyStepVisible(): Promise<void> {
    await expect(this.page.getByTestId('create-plan-review-step')).toBeVisible();
    await expect(this.page.getByRole('heading', { name: /Review and create/iu })).toBeVisible();
  }

  async verifyStorageMapAccessMode(
    mappingIndex: number,
    expectedAccessMode: string,
  ): Promise<void> {
    const reviewTable = this.page.getByTestId('storage-map-review-table');
    await expect(reviewTable).toBeVisible();
    await expect(reviewTable.getByText('Access mode')).toBeVisible();

    const rows = reviewTable.locator('tbody tr');
    await expect(rows.nth(mappingIndex)).toContainText(expectedAccessMode);
  }

  async verifyStorageMapOffloadDetails(
    mappingIndex: number,
    expectedOffload: {
      /** Inventory host ID shown in review (form value), not the chip display name. */
      dedicatedMigrationHost?: string;
      offloadPlugin?: string;
      storageProduct?: string;
      storageSecret?: string;
    },
  ): Promise<void> {
    const reviewTable = this.page.getByTestId('storage-map-review-table');
    await expect(reviewTable).toBeVisible();

    const rows = reviewTable.locator('tbody tr:not([class*="expanded"])');
    const expandButton = rows.nth(mappingIndex).locator('button').first();
    await expandButton.click();

    const offloadDetails = this.page.getByTestId(`review-offload-details-${mappingIndex}`);
    await expect(offloadDetails).toBeVisible();

    if (expectedOffload.offloadPlugin) {
      await expect(this.page.getByTestId(`review-offload-plugin-${mappingIndex}`)).toContainText(
        expectedOffload.offloadPlugin,
      );
    }

    if (expectedOffload.storageSecret) {
      await expect(this.page.getByTestId(`review-storage-secret-${mappingIndex}`)).toContainText(
        expectedOffload.storageSecret,
      );
    }

    if (expectedOffload.storageProduct) {
      await expect(this.page.getByTestId(`review-storage-product-${mappingIndex}`)).toContainText(
        expectedOffload.storageProduct,
      );
    }

    if (expectedOffload.dedicatedMigrationHost) {
      const dedicatedHosts = this.page.getByTestId(
        `review-dedicated-migration-hosts-${mappingIndex}`,
      );
      await expect(dedicatedHosts).toBeVisible();
      await expect(dedicatedHosts).toContainText(expectedOffload.dedicatedMigrationHost);
    }
  }

  async verifyStorageMapSection(expectedStorageMap: StorageMap): Promise<void> {
    const section = this.storageMapSection;
    await expect(section).toBeVisible();
    if (expectedStorageMap?.name) {
      if (isVersionAtLeast(V2_11_0)) {
        if (expectedStorageMap.isPreexisting) {
          await expect(section.getByTestId('review-storage-map')).toContainText(
            expectedStorageMap.name,
          );
        } else {
          await expect(
            section.locator('.pf-v6-c-description-list__group', { hasText: 'Storage map name' }),
          ).toContainText(expectedStorageMap.name);
        }
      } else {
        await expect(
          section.locator('.pf-v5-c-description-list__group', { hasText: 'Storage map name' }),
        ).toContainText(expectedStorageMap.name);
      }
    }
  }

  async verifyVirtualMachinesSection(): Promise<void> {
    await expect(this.page.getByTestId('review-virtual-machines-section')).toBeVisible();
    await expect(this.page.getByTestId('review-vm-count')).toContainText(
      /virtual machines? selected/u,
    );
  }
}
