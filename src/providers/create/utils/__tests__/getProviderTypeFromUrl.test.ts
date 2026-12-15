import { describe, expect, it } from '@jest/globals';
import { PROVIDER_TYPES } from '@utils/providers/constants';

import { getProviderTypeFromUrl } from '../getProviderTypeFromUrl';

describe('getProviderTypeFromUrl', () => {
  it('returns a supported provider type', () => {
    expect(getProviderTypeFromUrl(PROVIDER_TYPES.ec2)).toBe(PROVIDER_TYPES.ec2);
  });

  it('ignores a missing provider type', () => {
    expect(getProviderTypeFromUrl(null)).toBeUndefined();
  });

  it('ignores an unsupported provider type', () => {
    expect(getProviderTypeFromUrl('not-a-provider')).toBeUndefined();
  });
});
