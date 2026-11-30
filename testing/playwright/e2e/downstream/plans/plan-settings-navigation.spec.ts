import { expect, test } from '@playwright/test';

import { MTV_NAMESPACE } from '../../../utils/resource-manager/constants';
import { V5_1_0 } from '../../../utils/version/constants';
import { isVersionAtLeast } from '../../../utils/version/version';

// Uses the cluster's existing Ready plan (p002) — avoids creating a new
// provider via UI, which is flaky on this cluster and unrelated to the
// Settings navigation feature under test.
const KNOWN_PLAN_NAME = 'p002';
const KNOWN_PLAN_NAMESPACE = MTV_NAMESPACE;

test.describe('Plan Settings - Navigation', { tag: '@downstream' }, () => {
  test.skip(!isVersionAtLeast(V5_1_0), 'Settings tab requires MTV 5.1.0+');

  test('should display Settings tab with side navigation, section titles, and URL sync', async ({
    page,
  }) => {
    await page.goto(
      `/k8s/ns/${KNOWN_PLAN_NAMESPACE}/forklift.konveyor.io~v1beta1~Plan/${KNOWN_PLAN_NAME}/settings`,
    );

    await test.step('Settings tab content is visible', async () => {
      await expect(page.getByTestId('plan-settings-page')).toBeVisible();
    });

    await test.step('Side navigation lists all vSphere sections in order', async () => {
      const expectedLabels = [
        'Guest conversion',
        'Transfer and network',
        'Naming',
        'Target VM',
        'Convertor pods',
      ];
      const navIds = ['guest', 'transfer', 'naming', 'target', 'convertor'];

      for (let i = 0, len = navIds.length; i < len; i += 1) {
        const navItem = page.locator(`#plan-settings-nav-${navIds[i]}`);
        await expect(navItem).toBeVisible();
        await expect(navItem).toContainText(expectedLabels[i]);
      }
    });

    await test.step('Each section shows correct title and description', async () => {
      const sections: Record<string, { description: string; title: string }> = {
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

      for (const sectionId of Object.keys(sections)) {
        await page.locator(`#plan-settings-nav-${sectionId}`).click();
        await expect(page.getByTestId(`plan-settings-section-${sectionId}-title`)).toContainText(
          sections[sectionId].title,
        );
        await expect(
          page.getByTestId(`plan-settings-section-${sectionId}-description`),
        ).toContainText(sections[sectionId].description);
      }
    });

    await test.step('Clicking side navigation updates the URL section param', async () => {
      await page.locator('#plan-settings-nav-transfer').click();
      await expect(page.getByTestId('plan-settings-section-transfer')).toBeVisible();
      expect(page.url()).toContain('section=transfer');

      await page.locator('#plan-settings-nav-naming').click();
      await expect(page.getByTestId('plan-settings-section-naming')).toBeVisible();
      expect(page.url()).toContain('section=naming');
    });

    await test.step('Direct navigation via section query param', async () => {
      await page.goto(
        `/k8s/ns/${KNOWN_PLAN_NAMESPACE}/forklift.konveyor.io~v1beta1~Plan/${KNOWN_PLAN_NAME}/settings?section=convertor`,
      );
      await expect(page.getByTestId('plan-settings-section-convertor')).toBeVisible();
    });

    await test.step('Invalid section falls back to first visible section', async () => {
      await page.goto(
        `/k8s/ns/${KNOWN_PLAN_NAMESPACE}/forklift.konveyor.io~v1beta1~Plan/${KNOWN_PLAN_NAME}/settings?section=bogus`,
      );
      await expect(page.getByTestId('plan-settings-section-guest')).toBeVisible();
      expect(page.url()).toContain('section=guest');
    });

    await test.step('Non-existent plan shows error', async () => {
      await page.goto(
        `/k8s/ns/${KNOWN_PLAN_NAMESPACE}/forklift.konveyor.io~v1beta1~Plan/nonexistent-plan/settings`,
      );
      await expect(page.getByText('Unable to load plan settings')).toBeVisible();
    });
  });
});
