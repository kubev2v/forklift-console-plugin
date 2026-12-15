import { useCallback, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import onCreateCopyApplianceTemplate from 'src/providers/details/tabs/Details/components/DetailsSection/onCreateCopyApplianceTemplate';
import { getProviderDetailsPageUrl } from 'src/providers/utils/getProviderDetailsPageUrl';
import { isProviderUsingCopyAppliance } from 'src/providers/utils/isProviderUsingCopyAppliance';
import { isVSphereEsxiProvider } from 'src/providers/utils/vsphere/datacenter';

import { CopyApplianceTemplateModel, SecretModel, type V1beta1Provider } from '@forklift-ui/types';
import { k8sDelete, useAccessReview } from '@openshift-console/dynamic-plugin-sdk';
import { TELEMETRY_EVENTS } from '@utils/analytics/constants';
import { useForkliftAnalytics } from '@utils/analytics/hooks/useForkliftAnalytics';
import { getNamespace, getType } from '@utils/crds/common/selectors';
import { t } from '@utils/i18n';
import { PROVIDER_TYPES } from '@utils/providers/constants';

import { ProviderFormFieldId } from '../fields/constants';
import { createProviderOnce } from '../utils/createProviderOnce';
import { prepareProviderSubmission } from '../utils/prepareProviderSubmission';
import type { ProviderCreationProgress } from '../utils/providerCreation.types';

import type {
  CreateProviderWorkflow,
  DeployProviderPlacement,
  UseCreateProviderWorkflowParams,
} from './createProviderWorkflow.types';
import { useSubmissionCancellation } from './useSubmissionCancellation';

export const useCreateProviderWorkflow = ({
  handleSubmit,
}: UseCreateProviderWorkflowParams): CreateProviderWorkflow => {
  const navigate = useNavigate();
  const { trackEvent } = useForkliftAnalytics();
  const [apiError, setApiError] = useState<Error | null>(null);
  const [createdProvider, setCreatedProvider] = useState<V1beta1Provider>();
  const [isDeploying, setIsDeploying] = useState(false);
  const [isPreparingSubmission, setIsPreparingSubmission] = useState(false);
  const [isProviderPersisted, setIsProviderPersisted] = useState(false);
  const [isSecretCreated, setIsSecretCreated] = useState(false);
  const creationProgress = useRef<ProviderCreationProgress>({});
  const deploymentInFlight = useRef(false);
  const templateCreated = useRef(false);
  const { cancelCurrentSubmission, isSubmissionCancelled, startSubmission } =
    useSubmissionCancellation();
  const [canCreateCopyApplianceTemplate] = useAccessReview({
    group: CopyApplianceTemplateModel.apiGroup,
    namespace: getNamespace(createdProvider),
    resource: CopyApplianceTemplateModel.plural,
    verb: 'create',
  });

  const onCreate = useCallback(
    async (onContinue: () => void): Promise<void> => {
      await handleSubmit(async (formData) => {
        setApiError(null);
        const submissionId = startSubmission();
        const namespace = formData[ProviderFormFieldId.ProviderProject];
        const providerType = formData[ProviderFormFieldId.ProviderType];
        trackEvent(TELEMETRY_EVENTS.PROVIDER_CREATE_STARTED, { namespace, providerType });

        try {
          setIsPreparingSubmission(true);
          const submission = await prepareProviderSubmission(formData);
          if (isSubmissionCancelled(submissionId)) {
            return;
          }

          const provider = await createProviderOnce(
            submission.formData,
            creationProgress.current,
            submission.ec2Target,
          );
          setCreatedProvider(provider);
          trackEvent(TELEMETRY_EVENTS.PROVIDER_CREATE_COMPLETED, {
            namespace,
            providerType: getType(provider),
          });

          if (isProviderUsingCopyAppliance(provider)) {
            onContinue();
            return;
          }
          if (getType(provider) === PROVIDER_TYPES.vsphere && !isVSphereEsxiProvider(provider)) {
            onContinue();
            return;
          }
          navigate(getProviderDetailsPageUrl(provider))?.catch(() => undefined);
        } catch (error) {
          if (isSubmissionCancelled(submissionId)) {
            return;
          }

          trackEvent(TELEMETRY_EVENTS.PROVIDER_CREATE_FAILED, {
            error: error instanceof Error ? error.message : 'Unknown error',
            namespace,
            providerType,
          });
          setApiError(error as Error);
        } finally {
          setIsPreparingSubmission(false);
          setIsSecretCreated(Boolean(creationProgress.current.secret));
          setIsProviderPersisted(Boolean(creationProgress.current.provider));
        }
      })();
    },
    [handleSubmit, isSubmissionCancelled, navigate, startSubmission, trackEvent],
  );

  const onDeploy = useCallback(
    async ({ canDeploy, placement }: DeployProviderPlacement): Promise<void> => {
      const { provider } = creationProgress.current;
      if (!provider || !canDeploy || deploymentInFlight.current) {
        return;
      }
      if (!canCreateCopyApplianceTemplate) {
        setApiError(
          new Error(t('You do not have permission to create a copy appliance template.')),
        );
        return;
      }

      deploymentInFlight.current = true;
      setApiError(null);
      setIsDeploying(true);
      try {
        if (!templateCreated.current) {
          await onCreateCopyApplianceTemplate(provider, placement);
          // eslint-disable-next-line require-atomic-updates -- deploymentInFlight serializes deployment.
          templateCreated.current = true;
        }
        navigate(getProviderDetailsPageUrl(provider))?.catch(() => undefined);
      } catch (error) {
        setApiError(error as Error);
      } finally {
        // eslint-disable-next-line require-atomic-updates -- Only the active deployment clears its guard.
        deploymentInFlight.current = false;
        setIsDeploying(false);
      }
    },
    [canCreateCopyApplianceTemplate, navigate],
  );

  const onCancel = useCallback(async (): Promise<void> => {
    cancelCurrentSubmission();
    const { provider, secret } = creationProgress.current;
    if (secret && !provider) {
      await k8sDelete({ model: SecretModel, resource: secret }).catch(() => undefined);
    }
    // eslint-disable-next-line require-atomic-updates -- Cancelling ends this wizard session.
    creationProgress.current = {};
    deploymentInFlight.current = false;
    templateCreated.current = false;
  }, [cancelCurrentSubmission]);

  return {
    apiError,
    canCreateCopyApplianceTemplate,
    createdProvider,
    isDeploying,
    isPreparingSubmission,
    isProviderPersisted,
    isSecretCreated,
    onCancel,
    onCreate,
    onDeploy,
  };
};
