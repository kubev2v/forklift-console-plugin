import { useMemo } from 'react';
import { useLatestPlanMigration } from 'src/plans/hooks/useLatestPlanMigration';
import { usePlanMigration } from 'src/plans/hooks/usePlanMigration';

import {
  CopyApplianceModelGroupVersionKind,
  type IoK8sApiBatchV1Job,
  type IoK8sApiCoreV1PersistentVolumeClaim,
  type IoK8sApiCoreV1Pod,
  type V1beta1CopyAppliance,
  type V1beta1DataVolume,
  type V1beta1Plan,
} from '@forklift-ui/types';
import type { WatchK8sResource } from '@openshift-console/dynamic-plugin-sdk';
import {
  DataVolumeModelGroupVersionKind,
  JobModelGroupVersionKind,
  PersistentVolumeClaimModelGroupVersionKind,
  PodModelGroupVersionKind,
} from '@utils/crds/common/models';
import { getNamespace, getUID } from '@utils/crds/common/selectors';
import {
  getPlanIsWarm,
  getPlanSourceProviderNamespace,
  getPlanTargetNamespace,
  getPlanVirtualMachines,
} from '@utils/crds/plans/selectors';
import { useK8sWatchResource } from '@utils/hooks/useK8sWatchResource';

import { getPlanVirtualMachineIdByName } from '../../utils/getPlanVirtualMachineIdByName';
import { getPlanVirtualMachinesDict } from '../../utils/utils';
import type { MigrationResources, MigrationStatusVirtualMachinePageData } from '../utils/types';
import { groupByVmId } from '../utils/utils';

import { createWatchOptions } from './utils/createWatchOptions';
import { usePvcEvents } from './usePvcEvents';

export const useMigrationResources = (plan: V1beta1Plan): MigrationResources => {
  const [latestMigration, migrationLoaded, migrationError] = useLatestPlanMigration(plan);
  const [activeMigration] = usePlanMigration(plan);
  const migrationUid = latestMigration ? getUID(latestMigration) : undefined;
  const planUid = getUID(plan);

  const watchOptions = useMemo(
    (): WatchK8sResource | null => createWatchOptions(plan, planUid, migrationUid),
    [migrationUid, plan, planUid],
  );

  const [pods, podsLoaded, podsError] = useK8sWatchResource<IoK8sApiCoreV1Pod[]>(
    watchOptions ? { ...watchOptions, groupVersionKind: PodModelGroupVersionKind } : null,
  );

  const [jobs, jobsLoaded, jobsError] = useK8sWatchResource<IoK8sApiBatchV1Job[]>(
    watchOptions
      ? {
          ...watchOptions,
          groupVersionKind: JobModelGroupVersionKind,
          namespace: getNamespace(plan),
        }
      : null,
  );

  const [pvcs, pvcsLoaded, pvcsError] = useK8sWatchResource<IoK8sApiCoreV1PersistentVolumeClaim[]>(
    watchOptions
      ? { ...watchOptions, groupVersionKind: PersistentVolumeClaimModelGroupVersionKind }
      : null,
  );

  const [dvs, dvsLoaded, dvsError] = useK8sWatchResource<V1beta1DataVolume[]>(
    watchOptions ? { ...watchOptions, groupVersionKind: DataVolumeModelGroupVersionKind } : null,
  );

  const [copyAppliances, copyAppliancesLoaded, copyAppliancesError] = useK8sWatchResource<
    V1beta1CopyAppliance[]
  >(
    watchOptions
      ? {
          ...watchOptions,
          groupVersionKind: CopyApplianceModelGroupVersionKind,
          namespace: getPlanSourceProviderNamespace(plan),
        }
      : null,
  );

  const virtualMachines = getPlanVirtualMachines(plan);
  const hasWatchScope = Boolean(migrationUid && planUid);

  const resourcesLoaded =
    !hasWatchScope || (podsLoaded && jobsLoaded && pvcsLoaded && dvsLoaded && copyAppliancesLoaded);

  const dvsDict = useMemo(
    () => (hasWatchScope && dvsLoaded && !dvsError ? groupByVmId(dvs) : {}),
    [hasWatchScope, dvs, dvsLoaded, dvsError],
  );
  const jobsDict = useMemo(
    () => (hasWatchScope && jobsLoaded && !jobsError ? groupByVmId(jobs) : {}),
    [hasWatchScope, jobs, jobsLoaded, jobsError],
  );
  const podsDict = useMemo(
    () => (hasWatchScope && podsLoaded && !podsError ? groupByVmId(pods) : {}),
    [hasWatchScope, pods, podsLoaded, podsError],
  );
  const pvcsDict = useMemo(
    () => (hasWatchScope && pvcsLoaded && !pvcsError ? groupByVmId(pvcs) : {}),
    [hasWatchScope, pvcs, pvcsLoaded, pvcsError],
  );

  const { pvcsEventsDict } = usePvcEvents(plan, hasWatchScope);

  const copyAppliancesDict = useMemo(
    () =>
      hasWatchScope && copyAppliancesLoaded && !copyAppliancesError
        ? groupByVmId(copyAppliances)
        : {},
    [hasWatchScope, copyAppliances, copyAppliancesLoaded, copyAppliancesError],
  );

  const vmDict = getPlanVirtualMachinesDict(plan);

  const migrationListData = useMemo(() => {
    return virtualMachines.map((specVM) => {
      const id = specVM?.id ?? getPlanVirtualMachineIdByName(plan, specVM?.name) ?? '';
      return {
        activeMigration,
        copyAppliances: copyAppliancesDict[id],
        dvs: dvsDict[id],
        isWarm: getPlanIsWarm(plan) ?? plan.spec?.type === 'warm',
        jobs: jobsDict[id],
        migration: latestMigration,
        plan,
        pods: podsDict[id],
        pvcs: pvcsDict[id],
        pvcsEvents: pvcsEventsDict,
        specVM,
        statusVM: vmDict[id],
        targetNamespace: getPlanTargetNamespace(plan),
        vmId: id,
        vmName: vmDict[id]?.newName ?? vmDict[id]?.name ?? specVM.name ?? '',
      };
    }) as MigrationStatusVirtualMachinePageData[];
  }, [
    latestMigration,
    activeMigration,
    virtualMachines,
    copyAppliancesDict,
    dvsDict,
    jobsDict,
    podsDict,
    pvcsDict,
    pvcsEventsDict,
    vmDict,
    plan,
  ]);

  return {
    error: migrationError ?? podsError ?? jobsError ?? pvcsError ?? dvsError ?? copyAppliancesError,
    loaded: migrationLoaded && resourcesLoaded,
    migrationListData,
  };
};
