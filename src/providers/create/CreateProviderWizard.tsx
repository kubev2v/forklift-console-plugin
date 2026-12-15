import type { FC } from 'react';
import { useNavigate } from 'react-router';

import { Wizard, WizardStep } from '@patternfly/react-core';
import { useForkliftTranslation } from '@utils/i18n';

import type { CreateProviderWizardState } from './hooks/createProviderWizard.types';
import type { CreateProviderWorkflow } from './hooks/createProviderWorkflow.types';
import { PROVIDER_DETAILS_STEP_ID } from './utils/wizardConstants';
import { createProviderDatacenterWizardStep } from './CreateProviderDatacenterWizardStep';
import CreateProviderDetailsForm from './CreateProviderDetailsForm';
import CreateProviderWizardFooter from './CreateProviderWizardFooter';

type CreateProviderWizardProps = {
  canCreate: boolean;
  isSubmitting: boolean;
  wizard: CreateProviderWizardState;
  workflow: CreateProviderWorkflow;
};

const CreateProviderWizard: FC<CreateProviderWizardProps> = ({
  canCreate,
  isSubmitting,
  wizard,
  workflow,
}) => {
  const { t } = useForkliftTranslation();
  const navigate = useNavigate();
  const { canDeploy, canFinish, createdProviderUrl, datacenter, placement } = wizard;

  return (
    <Wizard
      className="create-provider-wizard"
      data-testid="create-provider-wizard"
      footer={
        <CreateProviderWizardFooter
          canCreate={canCreate}
          canDeploy={canDeploy}
          canFinish={canFinish}
          createdProviderUrl={createdProviderUrl}
          isApplianceSelected={wizard.isApplianceSelected}
          isDatacenterPending={datacenter.isPending}
          isPreparingSubmission={workflow.isPreparingSubmission}
          isSubmitting={isSubmitting || workflow.isDeploying}
          onCancel={workflow.onCancel}
          onCreate={workflow.onCreate}
          onDeploy={async () => {
            await workflow.onDeploy({ canDeploy, placement: placement.values });
          }}
          onFinish={(): void => {
            if (createdProviderUrl) {
              navigate(createdProviderUrl)?.catch(() => undefined);
            }
          }}
        />
      }
      isVisitRequired
      nav={{ isExpanded: true }}
    >
      <WizardStep
        id={PROVIDER_DETAILS_STEP_ID}
        isDisabled={Boolean(workflow.createdProvider)}
        name={t('Provider details')}
      >
        <CreateProviderDetailsForm
          apiError={workflow.apiError}
          createdProvider={workflow.createdProvider}
          isProviderPersisted={workflow.isProviderPersisted}
          isSubmitting={isSubmitting}
        />
      </WizardStep>
      {createProviderDatacenterWizardStep({
        apiError: workflow.apiError,
        canCreateCopyApplianceTemplate: workflow.canCreateCopyApplianceTemplate,
        createdProvider: workflow.createdProvider,
        datacenter,
        isApplianceSelected: wizard.isApplianceSelected,
        isVisible: wizard.isDatacenterStepVisible,
        placement,
      })}
    </Wizard>
  );
};

export default CreateProviderWizard;
