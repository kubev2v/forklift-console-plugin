import type { FC } from 'react';

import type { V1beta1Provider } from '@forklift-ui/types';
import { Form } from '@patternfly/react-core';
import { useForkliftTranslation } from '@utils/i18n';

import CreateProviderErrorAlert from './CreateProviderErrorAlert';
import ProviderTypeFields from './ProviderTypeFields';

type CreateProviderDetailsFormProps = {
  apiError: Error | null;
  createdProvider: V1beta1Provider | undefined;
  isProviderPersisted: boolean;
  isSubmitting: boolean;
};

const CreateProviderDetailsForm: FC<CreateProviderDetailsFormProps> = ({
  apiError,
  createdProvider,
  isProviderPersisted,
  isSubmitting,
}) => {
  const { t } = useForkliftTranslation();
  const isFieldsDisabled = isSubmitting || Boolean(createdProvider) || isProviderPersisted;

  return (
    <Form aria-label={t('Provider details')} className="create-provider-form">
      <fieldset className="create-provider-form__fields" disabled={isFieldsDisabled}>
        <ProviderTypeFields />
      </fieldset>
      {apiError && !createdProvider && <CreateProviderErrorAlert apiError={apiError} />}
    </Form>
  );
};

export default CreateProviderDetailsForm;
