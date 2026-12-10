import { DISK_TRANSFER_METHOD_ANNOTATION, VddkSetupMode } from 'src/providers/utils/constants';

import type { V1beta1CopyApplianceTemplate, V1beta1Provider } from '@forklift-ui/types';
import type { ProviderData } from '@utils/providers/types';

const provider = (pending: boolean, image?: string, placement = false): V1beta1Provider =>
  ({
    metadata: {
      annotations: pending
        ? { [DISK_TRANSFER_METHOD_ANNOTATION]: VddkSetupMode.CopyAppliance }
        : undefined,
      name: 'source',
      namespace: 'ns',
    },
    spec: {
      settings: {
        ...(placement ? { copyApplianceDatastore: 'datastore-1' } : {}),
        sdkEndpoint: 'esxi',
        vddkInitImage: image,
      },
      type: 'vsphere',
    },
  }) as unknown as V1beta1Provider;

export const data = (pending: boolean, image?: string, placement = false): ProviderData => ({
  permissions: { canCreate: true, canDelete: true, canGet: true, canPatch: true, loading: false },
  provider: provider(pending, image, placement),
});

export const template = {
  spec: { datastore: { id: 'datastore-1' } },
  metadata: { name: 'source-copy-appliance-template', namespace: 'ns' },
} as V1beta1CopyApplianceTemplate;
