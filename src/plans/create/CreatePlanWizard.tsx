import type { FC } from 'react';
import { FormProvider, useWatch } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router';

import { CreationMethod, TELEMETRY_EVENTS } from '@utils/analytics/constants';
import { useForkliftAnalytics } from '@utils/analytics/hooks/useForkliftAnalytics';
import { FEATURE_NAMES } from '@utils/constants';
import { useFeatureFlags } from '@utils/hooks/useFeatureFlags';
import useTargetStorages from '@utils/hooks/useTargetStorages';

import { useCreatePlanForm } from './hooks/useCreatePlanForm';
import { useSourceProviderFromSearchParams } from './hooks/useSourceProviderFromSearchParams';
import { GeneralFormFieldId } from './steps/general-information/constants';
import { getCreatedPlanPath } from './utils/getCreatedPlanPath';
import { getDefaultFormValues } from './utils/getDefaultFormValues';
import { submitMigrationPlan } from './utils/submitMigrationPlan';
import CreatePlanWizardContextProvider from './CreatePlanWizardContextProvider';
import CreatePlanWizardInner from './CreatePlanWizardInner';

import './CreatePlanWizard.style.scss';

const CreatePlanWizard: FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isFeatureEnabled } = useFeatureFlags();
  const { trackEvent } = useForkliftAnalytics();

  const searchParams = new URLSearchParams(location.search);
  const searchPlanProject = searchParams.get('planProject') ?? undefined;
  const sourceProviderName = searchParams.get('sourceProvider') ?? undefined;

  const isLiveMigrationFeatureEnabled = isFeatureEnabled(FEATURE_NAMES.OCP_LIVE_MIGRATION);
  const defaultValues = getDefaultFormValues(
    searchPlanProject ? { planProject: searchPlanProject } : undefined,
  );

  const form = useCreatePlanForm({
    defaultValues,
    mode: 'onChange',
  });

  const {
    control,
    formState: { isSubmitting },
    getValues,
    handleSubmit,
    setValue,
  } = form;

  useSourceProviderFromSearchParams(setValue, sourceProviderName, searchPlanProject);

  const [planName, planProject, sourceProvider, targetProvider, targetProject] = useWatch({
    control,
    name: [
      GeneralFormFieldId.PlanName,
      GeneralFormFieldId.PlanProject,
      GeneralFormFieldId.SourceProvider,
      GeneralFormFieldId.TargetProvider,
      GeneralFormFieldId.TargetProject,
    ],
  });
  const [targetStorages] = useTargetStorages(targetProvider, targetProject);

  const onSubmit = async (): Promise<void> => {
    const formData = getValues();
    if (!isFeatureEnabled(FEATURE_NAMES.COPY_OFFLOAD)) {
      delete formData.offloadPopulatorPriorityClassName;
    }

    trackEvent(TELEMETRY_EVENTS.PLAN_CREATE_STARTED, {
      creationMethod: CreationMethod.PlanWizard,
      planNamespace: formData.planProject,
      sourceProviderType: formData.sourceProvider?.spec?.type,
      targetNamespace: formData.targetProject,
      targetProviderType: formData.targetProvider?.spec?.type,
    });

    const trackPlanWizardEvent = (eventType: string, properties = {}): void => {
      trackEvent(eventType, { ...properties, creationMethod: CreationMethod.PlanWizard });
    };

    try {
      await submitMigrationPlan(formData, trackPlanWizardEvent, targetStorages);

      await navigate(getCreatedPlanPath(planName, planProject));
    } catch (error) {
      trackEvent(TELEMETRY_EVENTS.PLAN_CREATE_FAILED, {
        creationMethod: CreationMethod.PlanWizard,
        error: error instanceof Error ? error.message : 'Unknown error',
        planNamespace: formData.planProject,
        sourceProviderType: formData.sourceProvider?.spec?.type,
        targetNamespace: formData.targetProject,
      });

      throw error;
    }
  };

  return (
    <FormProvider {...form}>
      <CreatePlanWizardContextProvider>
        <CreatePlanWizardInner
          isLiveMigrationFeatureEnabled={isLiveMigrationFeatureEnabled}
          isSubmitting={isSubmitting}
          onSubmit={handleSubmit(onSubmit)}
          sourceProvider={sourceProvider}
        />
      </CreatePlanWizardContextProvider>
    </FormProvider>
  );
};

export default CreatePlanWizard;
