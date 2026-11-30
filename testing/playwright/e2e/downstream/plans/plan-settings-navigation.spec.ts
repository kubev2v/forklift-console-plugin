import { expect, test } from '@playwright/test';

import { PlanDetailsPage } from '../../../page-objects/PlanDetailsPage/PlanDetailsPage';
import { MTV_NAMESPACE } from '../../../utils/resource-manager/constants';
import { V5_1_0 } from '../../../utils/version/constants';
import { requireVersion } from '../../../utils/version/version';

const KNOWN_PLAN_NAME = 'p002';
const KNOWN_PLAN_NAMESPACE = MTV_NAMESPACE;

test.describe('Plan Settings - Navigation', { tag: '@downstream' }, () => {
  // Settings tab introduced in MTV-6955 (5.1.0); not present on older releases.
  requireVersion(test, V5_1_0);

  test('should display Settings tab with side navigation, section titles, and URL sync', async ({
    page,
  }) => {
    const planDetailsPage = new PlanDetailsPage(page);
    const { settingsTab } = planDetailsPage;

    await test.step('Navigate to plan Settings tab', async () => {
      await settingsTab.navigateToSettings(KNOWN_PLAN_NAME, KNOWN_PLAN_NAMESPACE);
    });

    await test.step('Side navigation lists all vSphere sections in order', async () => {
      await settingsTab.expectSideNavOrder();
    });

    await test.step('Each section shows correct title and description', async () => {
      const sectionIds = ['guest', 'transfer', 'naming', 'target', 'convertor'] as const;
      for (const sectionId of sectionIds) {
        await settingsTab.selectSettingsSection(sectionId);
        await settingsTab.verifySectionContent(sectionId);
      }
    });

    await test.step('Clicking side navigation updates the URL section param', async () => {
      await settingsTab.selectSettingsSection('transfer');
      await expect(settingsTab.section('transfer')).toBeVisible();
      expect(page.url()).toContain('section=transfer');

      await settingsTab.selectSettingsSection('naming');
      await expect(settingsTab.section('naming')).toBeVisible();
      expect(page.url()).toContain('section=naming');
    });

    await test.step('Direct navigation via section query param', async () => {
      await settingsTab.navigateToSettings(KNOWN_PLAN_NAME, KNOWN_PLAN_NAMESPACE, {
        section: 'convertor',
      });
      await expect(settingsTab.section('convertor')).toBeVisible();
    });

    await test.step('Invalid section falls back to first visible section', async () => {
      await settingsTab.navigateToSettings(KNOWN_PLAN_NAME, KNOWN_PLAN_NAMESPACE, {
        section: 'bogus',
      });
      await expect(settingsTab.section('guest')).toBeVisible();
      expect(page.url()).toContain('section=guest');
    });

    await test.step('Non-existent plan shows error', async () => {
      await settingsTab.navigateToSettings('nonexistent-plan', KNOWN_PLAN_NAMESPACE);
      await expect(settingsTab.errorState).toBeVisible();
    });
  });
});
