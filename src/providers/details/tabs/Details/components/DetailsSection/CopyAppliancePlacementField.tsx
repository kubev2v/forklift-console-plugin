import type { FC } from 'react';
import { FormGroupWithHelpText } from 'src/components/common/FormGroupWithHelpText/FormGroupWithHelpText';

import TypeaheadSelect from '@components/common/TypeaheadSelect/TypeaheadSelect';
import type { TypeaheadSelectOption } from '@components/common/TypeaheadSelect/utils/types';

import {
  COPY_APPLIANCE_FIELD_IDS,
  type CopyApplianceSettingField,
} from './copyAppliancePlacementConfig';
import type { CopyAppliancePlacementFieldLabels } from './useCopyAppliancePlacementLabels';

type CopyAppliancePlacementFieldProps = {
  datastoreWarning?: string;
  field: CopyApplianceSettingField;
  inventoryLoading: boolean;
  isRequired?: boolean;
  label: CopyAppliancePlacementFieldLabels[CopyApplianceSettingField];
  onChange: (value: string) => void;
  selectOptions: TypeaheadSelectOption[];
  value: string;
};

const CopyAppliancePlacementField: FC<CopyAppliancePlacementFieldProps> = ({
  datastoreWarning,
  field,
  inventoryLoading,
  isRequired = false,
  label,
  onChange,
  selectOptions,
  value,
}) => (
  <FormGroupWithHelpText
    fieldId={COPY_APPLIANCE_FIELD_IDS[field]}
    helperText={datastoreWarning ?? label.help}
    isRequired={isRequired}
    label={label.label}
    validated={datastoreWarning ? 'warning' : 'default'}
  >
    <TypeaheadSelect
      allowClear
      isDisabled={inventoryLoading}
      isScrollable
      onChange={(selected) => {
        onChange(selected?.toString() ?? '');
      }}
      options={selectOptions}
      placeholder={label.placeholder}
      value={value}
    />
  </FormGroupWithHelpText>
);

export default CopyAppliancePlacementField;
