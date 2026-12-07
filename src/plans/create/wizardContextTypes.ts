import type { useSourceNetworks } from 'src/utils/hooks/useNetworks';
import type { useSourceStorages } from 'src/utils/hooks/useStorages';

import type { OpenShiftNetworkAttachmentDefinition, OVirtNicProfile } from '@forklift-ui/types';
import type { TargetStorage } from '@utils/storage/types';

import type { ProviderVirtualMachine } from './types';

type ResourceQueryResult<T> = [T, boolean, Error | null];

export type CreatePlanWizardContextProps = {
  network: {
    oVirtNicProfiles: ResourceQueryResult<OVirtNicProfile[]>;
    sources: ReturnType<typeof useSourceNetworks>;
    targets: ResourceQueryResult<OpenShiftNetworkAttachmentDefinition[]>;
  };
  storage: {
    sources: ReturnType<typeof useSourceStorages>;
    targets: ResourceQueryResult<TargetStorage[]>;
  };
  vmsWithDisks: ResourceQueryResult<ProviderVirtualMachine[]>;
};
