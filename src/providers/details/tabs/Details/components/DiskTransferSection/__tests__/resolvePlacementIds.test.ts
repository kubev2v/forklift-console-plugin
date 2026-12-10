import { isValidCopyAppliancePlacement } from '../../DetailsSection/isValidCopyAppliancePlacement';
import { toSelectOptions } from '../../DetailsSection/toSelectOptions';
import { resolvePlacementIds } from '../resolvePlacementIds';

it('requires an explicit network selection for a duplicate legacy name and preserves an explicit ID', () => {
  const options = {
    datastore: [{ content: 'Storage', value: 'datastore-1' }],
    folder: [{ content: '/DC/vm', value: 'group-v20' }],
    network: toSelectOptions([
      { id: 'network-1', name: 'Shared', path: '/DC/network/A/Shared' },
      { id: 'network-2', name: 'Shared', path: '/DC/network/B/Shared' },
      { id: 'network-3', name: 'network-2' },
    ]),
    resourcePool: [],
  };
  const placement = { datastore: 'Storage', folder: '/DC/vm', network: 'Shared', resourcePool: '' };
  expect(isValidCopyAppliancePlacement(resolvePlacementIds(placement, options), options)).toBe(
    false,
  );
  const selected = resolvePlacementIds({ ...placement, network: 'network-2' }, options);
  expect(selected.network).toBe('network-2');
  expect(isValidCopyAppliancePlacement(selected, options)).toBe(true);
});
