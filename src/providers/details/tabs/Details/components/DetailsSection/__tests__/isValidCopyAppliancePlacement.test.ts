import { describe, expect, it } from '@jest/globals';

import { isValidCopyAppliancePlacement } from '../isValidCopyAppliancePlacement';

const values = {
  datastore: 'datastore-1',
  folder: 'group-v20',
  network: 'network-1',
  resourcePool: 'resgroup-75',
};
const options = {
  datastore: [{ content: 'Storage', value: values.datastore }],
  folder: [{ content: '/DC/vm', value: values.folder }],
  network: [{ content: 'VM Network', value: values.network }],
  resourcePool: [{ content: '/DC/host/pool', value: values.resourcePool }],
};

describe('isValidCopyAppliancePlacement', () => {
  it('requires a datastore, folder and network but permits the default pool', () => {
    expect(isValidCopyAppliancePlacement(values, options)).toBe(true);

    for (const field of ['datastore', 'folder', 'network']) {
      expect(isValidCopyAppliancePlacement({ ...values, [field]: '' }, options)).toBe(false);
    }
    expect(
      isValidCopyAppliancePlacement(
        { ...values, resourcePool: '' },
        { ...options, resourcePool: [] },
      ),
    ).toBe(true);
  });

  it('rejects disabled and stale inventory choices', () => {
    expect(
      isValidCopyAppliancePlacement(values, {
        ...options,
        datastore: [{ ...options.datastore[0], optionProps: { isDisabled: true } }],
      }),
    ).toBe(false);
    expect(
      isValidCopyAppliancePlacement(values, {
        ...options,
        resourcePool: [],
      }),
    ).toBe(false);
  });
});
