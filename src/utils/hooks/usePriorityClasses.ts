import { useMemo } from 'react';

import { type K8sResourceCommon, useK8sWatchResource } from '@openshift-console/dynamic-plugin-sdk';
import { PRIORITY_CLASS_GVK } from '@utils/constants';
import { getName } from '@utils/crds/common/selectors';

type PriorityClass = K8sResourceCommon;

type UsePriorityClasses = () => {
  loaded: boolean;
  loadError: Error | null;
  priorityClasses: string[];
};

export const usePriorityClasses: UsePriorityClasses = () => {
  const [resources, loaded, loadError] = useK8sWatchResource<PriorityClass[]>({
    groupVersionKind: PRIORITY_CLASS_GVK,
    isList: true,
  });

  const priorityClasses = useMemo(
    () =>
      (resources ?? [])
        .flatMap((priorityClass) => {
          const name = getName(priorityClass);
          return name ? [name] : [];
        })
        .sort((first, second) => first.localeCompare(second)),
    [resources],
  );

  return { loaded, loadError, priorityClasses: loadError ? [] : priorityClasses };
};
