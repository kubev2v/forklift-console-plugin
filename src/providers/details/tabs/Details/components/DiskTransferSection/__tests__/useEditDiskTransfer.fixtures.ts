import { DISK_TRANSFER_METHOD_ANNOTATION, VddkSetupMode } from 'src/providers/utils/constants';

import type { V1beta1CopyApplianceTemplate, V1beta1Provider } from '@forklift-ui/types';

export const provider = {
  apiVersion: 'forklift.konveyor.io/v1beta1',
  kind: 'Provider',
  metadata: {
    annotations: { [DISK_TRANSFER_METHOD_ANNOTATION]: VddkSetupMode.CopyAppliance },
    name: 'source',
    namespace: 'ns',
  },
  spec: {
    secret: { name: 'source-secret', namespace: 'ns' },
    type: 'vsphere',
    settings: {
      datacenter: 'DC0',
      copyApplianceDatastore: 'datastore',
      copyApplianceFolder: '/folder',
      copyApplianceNetwork: 'network',
      copyApplianceResourcePool: '/pool',
    },
  },
} as V1beta1Provider;
export const template = {
  metadata: { name: 'source-copy-appliance-template', namespace: 'ns' },
} as V1beta1CopyApplianceTemplate;
export const props = { provider, templateLookupUnavailable: false };

export const vddkProvider = {
  ...provider,
  spec: { ...provider.spec, settings: { vddkInitImage: 'quay.io/vddk:latest' } },
} as V1beta1Provider;

export const placementIds = {
  datastore: 'datastore-1',
  folder: 'group-v20',
  network: 'network-1',
  resourcePool: 'resgroup-75',
};

export const placementOptions = {
  datastoreOptions: [{ content: 'datastore', value: placementIds.datastore }],
  datastoreWarning: (): undefined => undefined,
  folderOptions: [{ content: '/folder', value: placementIds.folder }],
  inventoryError: null as Error | null,
  inventoryErrors: {},
  inventoryLoading: false,
  networkOptions: [
    { alternateLabel: 'network', content: '/DC/network/network', value: placementIds.network },
  ],
  onRetry: (): void => undefined,
  resourcePoolOptions: [{ content: '/pool', value: placementIds.resourcePool }],
};
