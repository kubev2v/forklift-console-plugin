import type { FC, ReactNode } from 'react';
import { COPY_APPLIANCE_SETTING_FIELDS } from 'src/providers/details/tabs/Details/components/DetailsSection/copyAppliancePlacementConfig';
import CopyAppliancePlacementForm from 'src/providers/details/tabs/Details/components/DetailsSection/CopyAppliancePlacementForm';
import { useCopyAppliancePlacementLabels } from 'src/providers/details/tabs/Details/components/DetailsSection/useCopyAppliancePlacementLabels';

import {
  Alert,
  AlertVariant,
  Button,
  ButtonVariant,
  Stack,
  StackItem,
} from '@patternfly/react-core';
import { isEmpty } from '@utils/helpers';
import { useForkliftTranslation } from '@utils/i18n';

import type { CreateProviderPlacement } from './hooks/createProviderPlacement.types';
import CreateProviderInventoryError from './CreateProviderInventoryError';
import CreateProviderPlacementLoading from './CreateProviderPlacementLoading';

type CreateProviderPlacementInventoryProps = {
  leadingField?: ReactNode;
  placement: CreateProviderPlacement;
};

const CreateProviderPlacementInventory: FC<CreateProviderPlacementInventoryProps> = ({
  leadingField,
  placement,
}) => {
  const { t } = useForkliftTranslation();
  const { onChange, options, values } = placement;
  const labels = useCopyAppliancePlacementLabels();
  const {
    datastoreOptions,
    datastoreWarning,
    folderOptions,
    inventoryError,
    inventoryErrors,
    inventoryLoading,
    networkOptions,
    onRetry,
    resourcePoolOptions,
  } = options;
  const optionsByField = {
    datastore: datastoreOptions,
    folder: folderOptions,
    network: networkOptions,
    resourcePool: resourcePoolOptions,
  };
  const missingFields = COPY_APPLIANCE_SETTING_FIELDS.filter(
    (field) => field !== 'resourcePool' && isEmpty(optionsByField[field]),
  );
  if (inventoryLoading) {
    return <CreateProviderPlacementLoading label={t('Loading vSphere placement inventory')} />;
  }

  if (inventoryError) {
    return (
      <Stack className="create-provider-form" hasGutter>
        {leadingField && <StackItem>{leadingField}</StackItem>}
        <StackItem>
          <CreateProviderInventoryError
            error={inventoryError}
            errors={inventoryErrors}
            labels={labels}
            onRetry={onRetry}
          />
        </StackItem>
      </Stack>
    );
  }

  return (
    <Stack className="create-provider-form" hasGutter>
      <StackItem>
        {t(
          'Select placement for the sourcing appliance template. Datacenter, datastore, folder, and network are required.',
        )}
      </StackItem>
      {leadingField && <StackItem>{leadingField}</StackItem>}
      {!isEmpty(missingFields) && (
        <StackItem>
          <Alert
            actionLinks={
              <Button onClick={onRetry} variant={ButtonVariant.link}>
                {t('Retry')}
              </Button>
            }
            isInline
            title={t(
              'Required vSphere inventory is not available yet. Check the provider inventory.',
            )}
            variant={AlertVariant.warning}
          >
            <ul>
              {missingFields.map((field) => (
                <li key={field}>{labels[field].label}</li>
              ))}
            </ul>
          </Alert>
        </StackItem>
      )}
      <StackItem>
        <CopyAppliancePlacementForm
          datastoreOptions={datastoreOptions}
          datastoreWarning={datastoreWarning(values.datastore)}
          folderOptions={folderOptions}
          inventoryLoading={false}
          labels={labels}
          networkOptions={networkOptions}
          onChange={onChange}
          resourcePoolOptions={resourcePoolOptions}
          values={values}
        />
      </StackItem>
    </Stack>
  );
};

export default CreateProviderPlacementInventory;
