import type { VSphereDataStore } from '@forklift-ui/types';
import type { InventoryStorage } from '@utils/hooks/useStorages';

import type { PlacementOption } from './copyAppliancePlacementConfig';
import { formatDatastoreWarnings, getDatastoreWarnings } from './getDatastoreWarnings';

type Translate = (key: string, params?: Record<string, string | number>) => string;

const isVSphereDatastore = (storage: InventoryStorage): storage is VSphereDataStore =>
  storage.providerType === 'vsphere' &&
  Boolean(storage.id) &&
  'capacity' in storage &&
  'free' in storage;

export const toDatastoreSelectOptions = (
  storages: InventoryStorage[],
  t: Translate,
): PlacementOption[] =>
  storages
    .filter(isVSphereDatastore)
    .map((ds) => {
      const warnings = getDatastoreWarnings(ds);
      const description = formatDatastoreWarnings(warnings, t);
      const isInaccessible = warnings.some((warning) => warning.kind === 'inaccessible');
      return {
        alternateLabel: ds.path,
        content: ds.name,
        optionProps: { description: description || undefined, isDisabled: isInaccessible },
        value: ds.id,
      };
    })
    .sort((a, b) => a.content.localeCompare(b.content));

export const warningForDatastoreId = (
  storages: InventoryStorage[],
  id: string,
  t: Translate,
): string | undefined => {
  const ds = storages.filter(isVSphereDatastore).find((item) => item.id === id);
  if (!ds) {
    return undefined;
  }
  const text = formatDatastoreWarnings(getDatastoreWarnings(ds), t);
  return text || undefined;
};
