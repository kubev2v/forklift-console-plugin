import { useEffect, useRef } from 'react';
import { VddkSetupMode, VSphereEndpointType } from 'src/providers/utils/constants';
import { getProviderDetailsPageUrl } from 'src/providers/utils/getProviderDetailsPageUrl';
import { isProviderUsingCopyAppliance } from 'src/providers/utils/isProviderUsingCopyAppliance';
import { isVSphereEsxiProvider } from 'src/providers/utils/vsphere/datacenter';

import { getType } from '@utils/crds/common/selectors';
import { isEmpty } from '@utils/helpers';
import { PROVIDER_TYPES } from '@utils/providers/constants';

import type {
  CreateProviderWizardState,
  UseCreateProviderWizardParams,
} from './createProviderWizard.types';
import { useCreateProviderDatacenter } from './useCreateProviderDatacenter';
import { useCreateProviderPlacement } from './useCreateProviderPlacement';

export const useCreateProviderWizard = ({
  canCreateCopyApplianceTemplate,
  createdProvider,
  diskTransferMethod,
  endpointType,
  selectedProviderType,
}: UseCreateProviderWizardParams): CreateProviderWizardState => {
  const placement = useCreateProviderPlacement(createdProvider);
  const isApplianceSelected = createdProvider
    ? isProviderUsingCopyAppliance(createdProvider)
    : selectedProviderType === PROVIDER_TYPES.vsphere &&
      diskTransferMethod === VddkSetupMode.CopyAppliance;
  const isDatacenterStepVisible = createdProvider
    ? getType(createdProvider) === PROVIDER_TYPES.vsphere && !isVSphereEsxiProvider(createdProvider)
    : selectedProviderType === PROVIDER_TYPES.vsphere && endpointType !== VSphereEndpointType.ESXi;
  const datacenter = useCreateProviderDatacenter(
    isDatacenterStepVisible && placement.connection.isReady
      ? placement.connection.provider
      : undefined,
    isApplianceSelected,
  );

  const providerDatacenter = placement.connection.provider?.spec?.settings?.datacenter;
  const isDatacenterPersisted =
    !isApplianceSelected ||
    (!isEmpty(datacenter.value) &&
      !datacenter.inventoryError &&
      !datacenter.isPending &&
      (providerDatacenter === undefined || providerDatacenter === datacenter.value) &&
      (datacenter.isInventoryLoading ? false : placement.connection.isReady));
  const canDeploy =
    placement.canDeploy &&
    canCreateCopyApplianceTemplate &&
    (!isApplianceSelected || isDatacenterPersisted);
  const previousDatacenter = useRef(datacenter.value);
  useEffect(() => {
    if (previousDatacenter.current !== datacenter.value) {
      previousDatacenter.current = datacenter.value;
      if (isApplianceSelected) placement.resetValues();
    }
  }, [datacenter.value, isApplianceSelected, placement]);

  const createdProviderUrl = createdProvider
    ? getProviderDetailsPageUrl(createdProvider)
    : undefined;

  return {
    canDeploy,
    canFinish: Boolean(createdProviderUrl) && !datacenter.isPending,
    createdProviderUrl,
    datacenter,
    isApplianceSelected,
    isDatacenterStepVisible,
    placement,
  };
};
