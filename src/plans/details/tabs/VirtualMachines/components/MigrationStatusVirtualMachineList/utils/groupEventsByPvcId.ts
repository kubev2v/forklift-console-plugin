import type { IoK8sApiCoreV1Event } from '@forklift-ui/types';

export const groupEventsByPvcId = (
  events: IoK8sApiCoreV1Event[],
): Record<string, IoK8sApiCoreV1Event[]> =>
  events.reduce<Record<string, IoK8sApiCoreV1Event[]>>((acc, event) => {
    const pvcId = event.involvedObject.uid;
    if (pvcId) {
      if (!acc[pvcId]) acc[pvcId] = [];
      acc[pvcId].push(event);
    }
    return acc;
  }, {});
