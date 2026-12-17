import type { V1beta1Plan } from '@forklift-ui/types';
import { expect } from '@playwright/test';

import { setupPlanDetailsPage } from '../../../fixtures/helpers/planDetailsHelpers';
import { sharedProviderFixtures as test } from '../../../fixtures/resourceFixtures';
import { CreatePlanWizardPage } from '../../../page-objects/CreatePlanWizard/CreatePlanWizardPage';
import { createPlanTestData } from '../../../types/test-data';
import { DOWNSTREAM_PLAN_UI_TIMEOUT_MS } from '../../../utils/resource-manager/constants';
import { V5_1_0 } from '../../../utils/version/constants';
import { requireVersion } from '../../../utils/version/version';

/* eslint-disable @typescript-eslint/consistent-type-definitions */
// Field added for MTV-7454 — types@1.5.0 ships it in dist but tsc project
// resolution still reports TS2339 without augmentation; remove when tsc picks it up.
declare module '@forklift-ui/types' {
  export interface V1beta1PlanSpec {
    offloadPopulatorPriorityClassName?: string;
  }
}
/* eslint-enable @typescript-eslint/consistent-type-definitions */

test.describe('Plan Offload PriorityClass (MTV-7453)', { tag: '@downstream' }, () => {
  requireVersion(test, V5_1_0);
  test.describe.configure({ timeout: DOWNSTREAM_PLAN_UI_TIMEOUT_MS });

  test('should create a plan with offload priority class shown in Other settings', async ({
    page,
    resourceManager,
    testProvider,
  }) => {
    if (!testProvider) throw new Error('testProvider is required');

    const planName = `priority-class-wiz-${crypto.randomUUID().slice(0, 8)}`;
    const planData = createPlanTestData({
      planName,
      sourceProvider: testProvider.metadata.name,
    });

    const wizard = new CreatePlanWizardPage(page, resourceManager);

    await test.step('navigate to Other settings via wizard', async () => {
      await wizard.navigate();
      await wizard.navigateToAdditionalSettings(planData);
      await wizard.additionalSettings.verifyStepVisible();
    });

    await test.step('verify offload priority class field visibility (vSphere gating)', async () => {
      await wizard.additionalSettings.verifyOffloadPriorityClassVisible();
      await wizard.additionalSettings.verifyOffloadPriorityClassOptionCountAtLeast(2);
    });

    await test.step('select a priority class and verify review', async () => {
      const selectedName = await wizard.additionalSettings.selectOffloadPriorityClassPreferHigh();
      expect(selectedName).toBeTruthy();

      await wizard.clickSkipToReview();
      await wizard.review.verifyStepVisible();
      await wizard.review.verifyOffloadPriorityClassInReview(selectedName);
    });
  });

  test('should edit offload priority class on Settings → Transfer and verify persistence', async ({
    page,
    resourceManager,
    testPlan,
  }) => {
    const { planDetailsPage, planName } = await setupPlanDetailsPage(page, testPlan);
    const { settingsTab } = planDetailsPage;

    await test.step('open Transfer and network section and verify initial value', async () => {
      await settingsTab.navigateToTransferSection();
      await expect(settingsTab.offloadPriorityClassDetailItem()).toBeVisible();
      await settingsTab.verifyOffloadPriorityClassSetting('Cluster default');
    });

    await test.step('edit priority class via modal', async () => {
      await settingsTab.openOffloadPriorityClassEditModal();
      await expect(page.getByText(/Applies to vSphere XCOPY populator pods only/iu)).toBeVisible();

      const editSelectedName = await settingsTab.selectOffloadPriorityClassPreferHighInModal();
      await settingsTab.saveOffloadPriorityClassModal();
      await expect(settingsTab.offloadPriorityClassDetailItem()).not.toContainText(
        'Cluster default',
      );
      expect(editSelectedName).toBeTruthy();
      await settingsTab.verifyOffloadPriorityClassSetting(editSelectedName);

      const fetchedPlan: V1beta1Plan | null = await resourceManager.fetchPlan(planName);
      expect(fetchedPlan).not.toBeNull();
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
      expect(fetchedPlan?.spec?.offloadPopulatorPriorityClassName).toBe(editSelectedName);
    });

    await test.step('verify revert to cluster default', async () => {
      await settingsTab.openOffloadPriorityClassEditModal();
      await settingsTab.selectOffloadPriorityClassInModal('Cluster default');
      await settingsTab.saveOffloadPriorityClassModal();
      await settingsTab.verifyOffloadPriorityClassSetting('Cluster default');

      const revertedPlan: V1beta1Plan | null = await resourceManager.fetchPlan(planName);
      expect(revertedPlan).not.toBeNull();
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
      expect(revertedPlan?.spec?.offloadPopulatorPriorityClassName).toBeFalsy();
    });
  });
});
