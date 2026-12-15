import type { FC } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { useSearchParams } from 'react-router';

import { ProviderFormFieldId } from './fields/constants';
import { useCreateProviderWizard } from './hooks/useCreateProviderWizard';
import { useCreateProviderWorkflow } from './hooks/useCreateProviderWorkflow';
import { getDefaultFormValues } from './utils/getDefaultFormValues';
import { getProviderTypeFromUrl } from './utils/getProviderTypeFromUrl';
import CreateProviderFormContextProvider from './CreateProviderFormContextProvider';
import CreateProviderWizard from './CreateProviderWizard';
import type { CreateProviderFormData } from './types';

import './CreateProviderForm.style.scss';

const CreateProviderForm: FC = () => {
  const [searchParams] = useSearchParams();
  const form = useForm<CreateProviderFormData>({
    defaultValues: getDefaultFormValues(
      '',
      getProviderTypeFromUrl(searchParams.get('providerType')),
    ),
    mode: 'onChange',
  });
  const {
    control,
    formState: { isSubmitting, isValid },
    handleSubmit,
  } = form;
  const [selectedProject, selectedProviderType, diskTransferMethod, endpointType] = useWatch({
    control,
    name: [
      ProviderFormFieldId.ProviderProject,
      ProviderFormFieldId.ProviderType,
      ProviderFormFieldId.VsphereVddkSetupMode,
      ProviderFormFieldId.VsphereEndpointType,
    ],
  });

  const workflow = useCreateProviderWorkflow({ handleSubmit });
  const wizard = useCreateProviderWizard({
    canCreateCopyApplianceTemplate: workflow.canCreateCopyApplianceTemplate,
    createdProvider: workflow.createdProvider,
    diskTransferMethod,
    endpointType,
    selectedProviderType,
  });

  return (
    <FormProvider {...form}>
      <CreateProviderFormContextProvider namespace={selectedProject ?? ''}>
        <CreateProviderWizard
          canCreate={isValid}
          isSubmitting={isSubmitting}
          wizard={wizard}
          workflow={workflow}
        />
      </CreateProviderFormContextProvider>
    </FormProvider>
  );
};

export default CreateProviderForm;
