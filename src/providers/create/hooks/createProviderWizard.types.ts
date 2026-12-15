import type { VddkSetupMode, VSphereEndpointType } from 'src/providers/utils/constants';

import type { V1beta1Provider } from '@forklift-ui/types';

import type { CreateProviderPlacement } from './createProviderPlacement.types';
import type { CreateProviderDatacenter } from './useCreateProviderDatacenter';

export type UseCreateProviderWizardParams = {
  canCreateCopyApplianceTemplate: boolean;
  createdProvider: V1beta1Provider | undefined;
  diskTransferMethod: VddkSetupMode | undefined;
  endpointType: VSphereEndpointType | undefined;
  selectedProviderType: string | undefined;
};

export type CreateProviderWizardState = {
  canDeploy: boolean;
  canFinish: boolean;
  createdProviderUrl: string | undefined;
  datacenter: CreateProviderDatacenter;
  isApplianceSelected: boolean;
  isDatacenterStepVisible: boolean;
  placement: CreateProviderPlacement;
};
