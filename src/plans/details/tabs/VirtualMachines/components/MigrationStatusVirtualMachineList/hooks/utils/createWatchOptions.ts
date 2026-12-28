import type { V1beta1Plan } from '@forklift-ui/types';
import type { WatchK8sResource } from '@openshift-console/dynamic-plugin-sdk';
import { getPlanTargetNamespace } from '@utils/crds/plans/selectors';

export const createWatchOptions = (
  plan: V1beta1Plan,
  planUid: string | undefined,
  migrationUid: string | undefined,
): WatchK8sResource | null => {
  if (!migrationUid || !planUid) return null;

  return {
    isList: true,
    namespace: getPlanTargetNamespace(plan),
    namespaced: true,
    selector: {
      matchLabels: {
        migration: migrationUid,
        plan: planUid,
      },
    },
  };
};
