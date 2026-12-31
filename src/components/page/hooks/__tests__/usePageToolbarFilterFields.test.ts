import { renderHook } from '@testing-library/react';

import { usePageToolbarFilterFields } from '../usePageToolbarFilterFields';

import {
  fields,
  fieldsMetadata,
  PRIMARY_FILTER_LABEL,
  SECONDARY_FILTER_LABEL,
  STANDALONE_FILTER_LABEL,
} from './usePageToolbarFilterFields.fixtures';

describe('usePageToolbarFilterFields', () => {
  it('includes primary filters that are missing from fields', () => {
    const { result } = renderHook(() =>
      usePageToolbarFilterFields({
        fields,
        fieldsMetadata,
        flatData: [],
        sortedData: [],
      }),
    );

    expect(result.current.primaryFilters).toEqual(
      expect.arrayContaining([expect.objectContaining({ label: PRIMARY_FILTER_LABEL })]),
    );
  });

  it('maps each filter to exactly one group', () => {
    const { result } = renderHook(() =>
      usePageToolbarFilterFields({
        fields,
        fieldsMetadata,
        flatData: [],
        sortedData: [],
      }),
    );
    const { primaryFilters, secondaryFilters, standaloneFilters } = result.current;

    expect(primaryFilters).toEqual(
      expect.arrayContaining([expect.objectContaining({ label: PRIMARY_FILTER_LABEL })]),
    );
    expect(primaryFilters).toHaveLength(1);

    expect(secondaryFilters).toEqual(
      expect.arrayContaining([expect.objectContaining({ label: SECONDARY_FILTER_LABEL })]),
    );
    expect(secondaryFilters).toHaveLength(1);

    expect(standaloneFilters).toEqual(
      expect.arrayContaining([expect.objectContaining({ label: STANDALONE_FILTER_LABEL })]),
    );
    expect(standaloneFilters).toHaveLength(1);
  });
});
