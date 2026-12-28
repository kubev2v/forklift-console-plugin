import { useMemo } from 'react';

import type { IoK8sApiCoreV1Event, V1beta1Plan } from '@forklift-ui/types';
import { getPlanTargetNamespace } from '@utils/crds/plans/selectors';
import { useK8sWatchResource } from '@utils/hooks/useK8sWatchResource';

import { groupEventsByPvcId } from '../utils/groupEventsByPvcId';

export const usePvcEvents = (
  plan: V1beta1Plan,
  hasWatchScope: boolean,
): { pvcsEventsDict: Record<string, IoK8sApiCoreV1Event[]> } => {
  const [pvcEvents, pvcEventsLoaded, pvcEventsError] = useK8sWatchResource<IoK8sApiCoreV1Event[]>(
    hasWatchScope
      ? {
          fieldSelector: 'involvedObject.kind=PersistentVolumeClaim',
          groupVersionKind: { kind: 'Event', version: 'v1' },
          isList: true,
          namespace: getPlanTargetNamespace(plan),
          namespaced: true,
        }
      : null,
  );

  const pvcsEventsDict = useMemo(
    () =>
      hasWatchScope && pvcEventsLoaded && !pvcEventsError ? groupEventsByPvcId(pvcEvents) : {},
    [hasWatchScope, pvcEventsLoaded, pvcEventsError, pvcEvents],
  );

  return { pvcsEventsDict };
};
