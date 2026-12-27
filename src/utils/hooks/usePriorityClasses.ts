import { useMemo } from 'react';

import type { K8sResourceCommon } from '@openshift-console/dynamic-plugin-sdk';
import { PRIORITY_CLASS_GVK } from '@utils/constants';
import { getName } from '@utils/crds/common/selectors';

import { useK8sWatchResource } from './useK8sWatchResource';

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
    namespaced: false,
  });

  const priorityClasses = useMemo(
    () =>
      (loadError ? [] : (resources ?? []))
        .flatMap((priorityClass) => {
          const name = getName(priorityClass);
          return name ? [name] : [];
        })
        .sort((first, second) => first.localeCompare(second)),
    [loadError, resources],
  );

  return { loaded, loadError, priorityClasses };
};
