import type { TypeaheadSelectOption } from '@components/common/TypeaheadSelect/utils/types';

import {
  COPY_APPLIANCE_SETTING_FIELDS,
  type CopyAppliancePlacementValues,
  type CopyApplianceSettingField,
} from './copyAppliancePlacementConfig';

type PlacementOptions = Record<CopyApplianceSettingField, TypeaheadSelectOption[]>;

export const isValidCopyAppliancePlacement = (
  values: CopyAppliancePlacementValues,
  options: PlacementOptions,
): boolean =>
  COPY_APPLIANCE_SETTING_FIELDS.every((field) =>
    values[field]
      ? options[field].some(
          (option) => option.value === values[field] && !option.optionProps?.isDisabled,
        )
      : field === 'resourcePool',
  );
