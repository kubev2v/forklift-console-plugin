import { PlanModel, type V1beta1Plan } from '@forklift-ui/types';
import { k8sCreate } from '@openshift-console/dynamic-plugin-sdk';
import { getObjectRef, type ObjectRef } from '@utils/helpers/getObjectRef';
import { PROVIDER_TYPES } from '@utils/providers/constants';

import { MigrationTypeValue } from '../steps/migration-type/constants';
import type { CreatePlanParams } from '../types';

import { buildPlanSpecVms } from './buildPlanSpecVms';

/**
 * Constructs and creates a Plan custom resource from input params.
 * Connects providers, maps, transfer networks, hooks, and selected VMs.
 */
export const createPlan = async ({
  customScriptsConfigMap,
  instanceTypes,
  luks,
  migrateSharedDisks,
  migrationType,
  nbdeClevis,
  networkMap,
  offloadPopulatorPriorityClassName,
  planDescription,
  planName,
  planProject,
  postHook,
  preHook,
  preserveStaticIps,
  rootDevice,
  skipNicMacAddress,
  skipNicPciAddress,
  sourceProvider,
  storageMap,
  targetPowerState,
  targetProject,
  targetProvider,
  transferNetwork,
  vms,
}: CreatePlanParams): Promise<ObjectRef> => {
  // The NIC skip fields are vSphere-only in the backend, so never write them for other providers
  const isVsphere = sourceProvider?.spec?.type === PROVIDER_TYPES.vsphere;

  const plan: V1beta1Plan = {
    apiVersion: 'forklift.konveyor.io/v1beta1',
    kind: 'Plan',
    metadata: {
      name: planName,
      namespace: planProject,
    },
    spec: {
      ...(customScriptsConfigMap && {
        customizationScripts: {
          name: customScriptsConfigMap.metadata?.name,
          namespace: customScriptsConfigMap.metadata?.namespace,
        },
      }),
      ...(planDescription ? { description: planDescription } : {}),
      map: {
        network: getObjectRef(networkMap),
        storage: getObjectRef(storageMap),
      },
      migrateSharedDisks,
      ...(offloadPopulatorPriorityClassName && { offloadPopulatorPriorityClassName }),
      preserveStaticIPs: preserveStaticIps,
      provider: {
        destination: getObjectRef(targetProvider),
        source: getObjectRef(sourceProvider),
      },
      ...(isVsphere && skipNicMacAddress && { skipNicMacAddress }),
      ...(isVsphere && skipNicPciAddress && { skipNicPciAddress }),
      targetNamespace: targetProject,
      ...(transferNetwork && { transferNetwork }),
      targetPowerState,
      type: migrationType,
      vms: buildPlanSpecVms({
        instanceTypes,
        luks,
        nbdeClevis,
        postHook,
        preHook,
        rootDevice,
        vms,
      }),
      warm: migrationType === MigrationTypeValue.Warm,
    },
  };

  const createdPlan = await k8sCreate({
    data: plan,
    model: PlanModel,
  });

  return getObjectRef(createdPlan);
};
