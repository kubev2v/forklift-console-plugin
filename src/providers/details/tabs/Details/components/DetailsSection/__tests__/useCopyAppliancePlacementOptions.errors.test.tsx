import type { V1beta1Provider } from '@forklift-ui/types';
import { act, renderHook } from '@testing-library/react';

import { useCopyAppliancePlacementOptions } from '../useCopyAppliancePlacementOptions';

const provider = {
  metadata: { uid: 'provider-uid' },
  spec: { type: 'vsphere' },
} as V1beta1Provider;
const mockRefresh = jest.fn();
const mockInventoryResponses: Record<
  string,
  { error: Error | null; inventory: { id: string; path: string }[] | null; loading: boolean }
> = {
  'folders?detail=1': { error: null, inventory: [], loading: false },
  'resourcepools?detail=1': { error: null, inventory: [], loading: false },
};
let mockStorageError: Error | null = null;
let mockNetworkError: Error | null = null;
const mockStorage = { capacity: 100, free: 100, name: 'Shared', providerType: 'vsphere' };
const mockUseProviderInventory = jest.fn(
  ({ subPath }: { subPath: string }): (typeof mockInventoryResponses)[string] =>
    mockInventoryResponses[subPath],
);

jest.mock('@utils/hooks/useProviderInventory', (): unknown => ({
  __esModule: true,
  default: (options: { subPath: string }): unknown => ({
    ...mockUseProviderInventory(options),
    forceRefresh: mockRefresh,
  }),
}));
jest.mock('@utils/hooks/useStorages', (): unknown => ({
  useSourceStorages: (): unknown => [
    [
      { ...mockStorage, id: 'datastore-1' },
      { ...mockStorage, accessible: false, id: 'datastore-2' },
    ],
    false,
    mockStorageError,
    mockRefresh,
  ],
}));
jest.mock('@utils/hooks/useNetworks', (): unknown => ({
  useSourceNetworks: (): unknown => [
    [{ id: 'network-1', name: 'VM Network' }],
    false,
    mockNetworkError,
    mockRefresh,
  ],
}));
jest.mock('src/utils/i18n', (): unknown => ({
  useForkliftTranslation: (): unknown => ({ t: (key: string): string => key }),
}));

describe('useCopyAppliancePlacementOptions inventory failures', () => {
  beforeEach(() => {
    mockStorageError = null;
    mockNetworkError = null;
    mockInventoryResponses['folders?detail=1'] = {
      error: null,
      inventory: [],
      loading: false,
    };
    mockInventoryResponses['resourcepools?detail=1'] = {
      error: null,
      inventory: [],
      loading: false,
    };
    mockUseProviderInventory.mockClear();
    mockRefresh.mockClear();
  });

  it('identifies a resource-pool endpoint failure after Provider readiness', () => {
    const poolError = new Error('404 Not Found');
    mockInventoryResponses['resourcepools?detail=1'].error = poolError;

    const { result } = renderHook(() => useCopyAppliancePlacementOptions(provider));

    expect(mockUseProviderInventory).toHaveBeenCalledWith(
      expect.objectContaining({ subPath: 'resourcepools?detail=1' }),
    );
    expect(result.current.inventoryLoading).toBe(false);
    expect(result.current.inventoryError).toBe(poolError);
    expect(result.current.inventoryErrors).toEqual({ resourcePool: poolError });
  });

  it('uses inventory IDs for placement and datastore warnings while presenting readable labels', () => {
    mockInventoryResponses['folders?detail=1'].inventory = [
      { id: 'group-v1', path: '/DC/vm' },
      { id: 'group-h2', path: '/DC/host' },
    ];
    mockInventoryResponses['resourcepools?detail=1'].inventory = [
      { id: 'resgroup-3', path: '/DC/host/Resources' },
    ];
    const { result } = renderHook(() => useCopyAppliancePlacementOptions(provider));
    expect(result.current.datastoreOptions.map((option) => option.value)).toEqual([
      'datastore-1',
      'datastore-2',
    ]);
    expect(result.current.datastoreWarning('datastore-1')).toBeUndefined();
    expect(result.current.datastoreWarning('datastore-2')).toBe('Inaccessible');
    expect(result.current.networkOptions).toEqual([{ content: 'VM Network', value: 'network-1' }]);
    expect(result.current.folderOptions).toEqual([{ content: '/DC/vm', value: 'group-v1' }]);
    expect(result.current.resourcePoolOptions).toContainEqual({
      content: '/DC/host/Resources',
      value: 'resgroup-3',
    });
  });

  it('refreshes every placement inventory without resetting the form', () => {
    const { result } = renderHook(() => useCopyAppliancePlacementOptions(provider));
    act(() => {
      result.current.onRetry();
    });
    expect(mockRefresh).toHaveBeenCalledTimes(4);
  });

  it('disables folder and resource-pool requests until a provider is available', () => {
    renderHook(() => useCopyAppliancePlacementOptions(undefined));
    expect(mockUseProviderInventory).toHaveBeenCalledWith(
      expect.objectContaining({ disabled: true, provider: undefined, subPath: 'folders?detail=1' }),
    );
    expect(mockUseProviderInventory).toHaveBeenCalledWith(
      expect.objectContaining({
        disabled: true,
        provider: undefined,
        subPath: 'resourcepools?detail=1',
      }),
    );
  });

  it('keeps independent datastore, network, and folder errors', () => {
    const datastoreError = new Error('403 Forbidden');
    const networkError = new Error('Network unavailable');
    const folderError = new Error('502 Bad Gateway');
    mockStorageError = datastoreError;
    mockNetworkError = networkError;
    mockInventoryResponses['folders?detail=1'].error = folderError;

    const { result } = renderHook(() => useCopyAppliancePlacementOptions(provider));

    expect(result.current.inventoryErrors).toEqual({
      datastore: datastoreError,
      folder: folderError,
      network: networkError,
    });
  });
});
