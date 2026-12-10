import { useCallback, useMemo } from 'react';

import type { V1beta1Provider } from '@forklift-ui/types';
import { useSourceNetworks } from '@utils/hooks/useNetworks';
import useProviderInventory from '@utils/hooks/useProviderInventory';
import { useSourceStorages } from '@utils/hooks/useStorages';
import { useForkliftTranslation } from '@utils/i18n';

import { COPY_APPLIANCE_INVENTORY_ENDPOINTS } from './copyApplianceInventoryConstants';
import type { CopyApplianceSettingField, PlacementOption } from './copyAppliancePlacementConfig';
import { toDatastoreSelectOptions, warningForDatastoreId } from './datastoreSelectOptions';
import { toSelectOptions } from './toSelectOptions';

type PathItem = { id: string; path?: string };

export const useCopyAppliancePlacementOptions = (
  provider: V1beta1Provider | undefined,
): {
  datastoreOptions: PlacementOption[];
  datastoreWarning: (id: string) => string | undefined;
  folderOptions: PlacementOption[];
  inventoryError: Error | null;
  inventoryErrors: Partial<Record<CopyApplianceSettingField, Error>>;
  inventoryLoading: boolean;
  networkOptions: PlacementOption[];
  onRetry: () => void;
  resourcePoolOptions: PlacementOption[];
} => {
  const { t } = useForkliftTranslation();
  const [storages, storagesLoading, storagesError, refreshStorages] = useSourceStorages(provider);
  const [networks, networksLoading, networksError, refreshNetworks] = useSourceNetworks(provider);
  const {
    error: foldersError,
    forceRefresh: refreshFolders,
    inventory: folders,
    loading: foldersLoading,
  } = useProviderInventory<PathItem[]>({
    disabled: !provider,
    provider,
    subPath: COPY_APPLIANCE_INVENTORY_ENDPOINTS.folder,
  });
  const {
    error: poolsError,
    forceRefresh: refreshPools,
    inventory: resourcePools,
    loading: poolsLoading,
  } = useProviderInventory<PathItem[]>({
    disabled: !provider,
    provider,
    subPath: COPY_APPLIANCE_INVENTORY_ENDPOINTS.resourcePool,
  });

  const onRetry = useCallback((): void => {
    refreshStorages();
    refreshNetworks();
    refreshFolders();
    refreshPools();
  }, [refreshFolders, refreshNetworks, refreshPools, refreshStorages]);

  const inventoryErrors = useMemo<Partial<Record<CopyApplianceSettingField, Error>>>(
    () => ({
      ...(storagesError ? { datastore: storagesError } : {}),
      ...(foldersError ? { folder: foldersError } : {}),
      ...(networksError ? { network: networksError } : {}),
      ...(poolsError ? { resourcePool: poolsError } : {}),
    }),
    [foldersError, networksError, poolsError, storagesError],
  );
  const datastoreOptions = useMemo(() => toDatastoreSelectOptions(storages, t), [storages, t]);

  const datastoreWarning = useMemo(
    () =>
      (id: string): string | undefined =>
        warningForDatastoreId(storages, id, t),
    [storages, t],
  );

  const folderOptions = useMemo(
    () =>
      toSelectOptions(
        (Array.isArray(folders) ? folders : []).filter((item) =>
          item.path?.split('/').includes('vm'),
        ),
      ),
    [folders],
  );
  const networkOptions = useMemo(() => toSelectOptions(networks), [networks]);
  const resourcePoolOptions = useMemo(
    () => [
      { content: t('Default'), value: '' },
      ...toSelectOptions(Array.isArray(resourcePools) ? resourcePools : []),
    ],
    [resourcePools, t],
  );

  return {
    datastoreOptions,
    datastoreWarning,
    folderOptions,
    inventoryError: storagesError ?? networksError ?? foldersError ?? poolsError,
    inventoryErrors,
    inventoryLoading: storagesLoading || networksLoading || foldersLoading || poolsLoading,
    networkOptions,
    onRetry,
    resourcePoolOptions,
  };
};
