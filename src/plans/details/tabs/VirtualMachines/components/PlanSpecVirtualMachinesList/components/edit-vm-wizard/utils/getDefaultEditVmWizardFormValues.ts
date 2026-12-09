import { getVmTargetPowerState } from 'src/plans/details/components/PlanStatus/utils/planStatusResolver';

import type { V1beta1Plan, V1beta1PlanSpecVms } from '@forklift-ui/types';
import { getPlanVirtualMachines, getVmExcludeDisks } from '@utils/crds/plans/selectors';

import type { EditVmWizardFormValues } from '../types';

export const getDefaultEditVmWizardFormValues = (
  plan: V1beta1Plan,
  vmIndex: number,
): EditVmWizardFormValues => {
  const vm: V1beta1PlanSpecVms | undefined = getPlanVirtualMachines(plan)[vmIndex];

  return {
    excludeDisks: getVmExcludeDisks(vm) ?? [],
    instanceType: vm?.instanceType,
    migrateSharedDisks: vm?.migrateSharedDisks,
    networkNameTemplate: vm?.networkNameTemplate,
    pvcNameTemplate: vm?.pvcNameTemplate,
    targetName: vm?.targetName ?? '',
    targetPowerState: getVmTargetPowerState(vm ?? {}),
    volumeNameTemplate: vm?.volumeNameTemplate,
  };
};
