import {
  COPY_APPLIANCE_SETTING_FIELDS,
  type CopyAppliancePlacementValues,
  type CopyApplianceSettingField,
  type PlacementOption,
} from '../DetailsSection/copyAppliancePlacementConfig';

export const resolvePlacementIds = (
  placement: CopyAppliancePlacementValues,
  options: Record<CopyApplianceSettingField, PlacementOption[]>,
): CopyAppliancePlacementValues => {
  const resolved = { ...placement };
  for (const field of COPY_APPLIANCE_SETTING_FIELDS) {
    const value = placement[field];
    if (value && !options[field].some((option) => option.value === value)) {
      const matches = options[field].filter(
        (option) => option.value && (option.content === value || option.alternateLabel === value),
      );
      if (matches.length === 1) {
        resolved[field] = String(matches[0].value);
      }
    }
  }
  return resolved;
};
