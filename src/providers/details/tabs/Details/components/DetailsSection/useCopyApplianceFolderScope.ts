import { isCopyApplianceFolderWithinDatacenter } from 'src/providers/utils/vsphere/datacenter';

import type { V1beta1Provider } from '@forklift-ui/types';
import { getVSphereDatacenter } from '@utils/crds/common/selectors';
import { getCopyApplianceFolder } from '@utils/crds/providers/selectors';
import useProviderInventory from '@utils/hooks/useProviderInventory';

type Datacenter = { id: string; name: string; path?: string };
type Folder = { datacenter: string; id: string };

export const useCopyApplianceFolderScope = (
  provider: V1beta1Provider,
  target: string,
  datacenters: Datacenter[] | null,
): 'checking' | 'compatible' | 'outside' | 'unknown' => {
  const setting = getCopyApplianceFolder(provider)?.trim();
  const checkScope = Boolean(
    target && setting && target !== getVSphereDatacenter(provider)?.trim(),
  );
  const isPath = setting?.includes('/');
  const {
    error,
    inventory: folder,
    loading,
  } = useProviderInventory<Folder>({
    disabled: !checkScope || isPath,
    provider,
    subPath: `folders/${encodeURIComponent(setting ?? '')}`,
  });

  if (!checkScope || !setting) return 'compatible';
  if (isPath)
    return isCopyApplianceFolderWithinDatacenter(setting, target) ? 'compatible' : 'outside';
  if (loading) return 'checking';
  if (error || folder?.id !== setting) return 'unknown';

  const owner = datacenters?.find(({ id }) => id === folder.datacenter);
  const ownerValue = target.includes('/') ? owner?.path : owner?.name;
  if (!ownerValue) return 'unknown';
  return ownerValue.split('/').filter(Boolean).join('/') ===
    target.split('/').filter(Boolean).join('/')
    ? 'compatible'
    : 'outside';
};
