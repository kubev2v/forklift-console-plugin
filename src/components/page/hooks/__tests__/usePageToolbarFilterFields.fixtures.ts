import { FilterDefType, type ResourceField } from '@components/common/utils/types';

export const PRIMARY_FILTER_LABEL = 'primary filter';
export const SECONDARY_FILTER_LABEL = 'secondary filter';
export const STANDALONE_FILTER_LABEL = 'standalone filter';
const COLUMN_FIELD_LABEL = 'column field';

export const fieldsMetadata: ResourceField[] = [
  {
    filter: {
      primary: true,
      type: FilterDefType.GroupedEnum,
    },
    label: PRIMARY_FILTER_LABEL,
    resourceFieldId: null,
  },
  {
    filter: {
      primary: false,
      type: FilterDefType.GroupedEnum,
    },
    label: SECONDARY_FILTER_LABEL,
    resourceFieldId: null,
  },
  {
    filter: {
      standalone: true,
      type: FilterDefType.GroupedEnum,
    },
    label: STANDALONE_FILTER_LABEL,
    resourceFieldId: null,
  },
  {
    label: COLUMN_FIELD_LABEL,
    resourceFieldId: 'column-field1-id',
  },
];

export const fields: ResourceField[] = [
  {
    label: COLUMN_FIELD_LABEL,
    resourceFieldId: 'column-field1-id',
  },
  {
    filter: {
      standalone: true,
      type: FilterDefType.GroupedEnum,
    },
    label: STANDALONE_FILTER_LABEL,
    resourceFieldId: null,
  },
];
