import type { FC } from 'react';

import type { TypeaheadSelectOption } from '@components/common/TypeaheadSelect/utils/types';
import { Form } from '@patternfly/react-core';

import {
  COPY_APPLIANCE_SETTING_FIELDS,
  type CopyAppliancePlacementValues,
  type CopyApplianceSettingField,
} from './copyAppliancePlacementConfig';
import CopyAppliancePlacementField from './CopyAppliancePlacementField';
import type { CopyAppliancePlacementFieldLabels } from './useCopyAppliancePlacementLabels';

type CopyAppliancePlacementFormProps = {
  datastoreOptions: TypeaheadSelectOption[];
  datastoreWarning?: string;
  folderOptions: TypeaheadSelectOption[];
  inventoryLoading: boolean;
  labels: CopyAppliancePlacementFieldLabels;
  networkOptions: TypeaheadSelectOption[];
  onChange: (field: CopyApplianceSettingField, value: string) => void;
  resourcePoolOptions: TypeaheadSelectOption[];
  values: CopyAppliancePlacementValues;
};

const CopyAppliancePlacementForm: FC<CopyAppliancePlacementFormProps> = ({
  datastoreOptions,
  datastoreWarning,
  folderOptions,
  inventoryLoading,
  labels,
  networkOptions,
  onChange,
  resourcePoolOptions,
  values,
}) => {
  const optionsByField: Record<CopyApplianceSettingField, TypeaheadSelectOption[]> = {
    datastore: datastoreOptions,
    folder: folderOptions,
    network: networkOptions,
    resourcePool: resourcePoolOptions,
  };

  return (
    <Form>
      {COPY_APPLIANCE_SETTING_FIELDS.map((field) => (
        <CopyAppliancePlacementField
          datastoreWarning={field === 'datastore' ? datastoreWarning : undefined}
          field={field}
          inventoryLoading={inventoryLoading}
          isRequired={field !== 'resourcePool'}
          key={field}
          label={labels[field]}
          onChange={(value) => {
            onChange(field, value);
          }}
          selectOptions={optionsByField[field]}
          value={values[field]}
        />
      ))}
    </Form>
  );
};

export default CopyAppliancePlacementForm;
