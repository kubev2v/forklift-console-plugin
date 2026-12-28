import type { V1beta1Plan } from '@forklift-ui/types';
import { renderHook } from '@testing-library/react';

import { usePvcEvents } from '../usePvcEvents';
const mockUseK8sWatchResource = jest.fn();
jest.mock('@utils/hooks/useK8sWatchResource', () => ({
  useK8sWatchResource: jest.fn((...args: unknown[]) => mockUseK8sWatchResource(...args)),
}));

const PLAN_UID = 'plan-uid-abc';
const OPENSHIFT_MTV_NS = 'openshift-mtv';
const SOURCE_PROVIDER_NS = 'vsphere-ns';

const mockPlan = {
  metadata: { name: 'mtv-6091-offload', namespace: OPENSHIFT_MTV_NS, uid: PLAN_UID },
  spec: {
    provider: { source: { name: 'vsphere', namespace: SOURCE_PROVIDER_NS } },
    targetNamespace: 'target-namespace',
    vms: [
      { id: 'vm-1008', name: 'mtv-tests-rhel8' },
      { id: 'vm-1009', name: 'mtv-tests-rhel8' },
    ],
  },
} as unknown as V1beta1Plan;

describe('usePvcEvents', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseK8sWatchResource.mockReturnValue([[], true, undefined]);
  });

  it('does not open a watch for a plan that never ran', () => {
    const hasWatchScope = false;
    renderHook(() => usePvcEvents(mockPlan, hasWatchScope));

    expect(mockUseK8sWatchResource).toHaveBeenCalledWith(null);
  });

  it('returns an empty dict when there is no watch scope', () => {
    const hasWatchScope = false;
    const { result } = renderHook(() => usePvcEvents(mockPlan, hasWatchScope));

    expect(result.current.pvcsEventsDict).toEqual({});
  });

  it("watches pvc related events in the plan's target namespace", () => {
    renderHook(() => usePvcEvents(mockPlan, true));

    const pvcEventsWatch = mockUseK8sWatchResource.mock.calls
      .map((call) => call[0])
      .find(
        (watch) =>
          watch?.fieldSelector === 'involvedObject.kind=PersistentVolumeClaim' &&
          watch?.groupVersionKind?.kind === 'Event',
      );

    expect(pvcEventsWatch).toMatchObject({
      namespace: 'target-namespace',
    });
  });

  it('returns an event dictionary with an entry for every pvc', () => {
    mockUseK8sWatchResource.mockReturnValue([
      [
        { involvedObject: { uid: 'pvc-uid-1' }, reason: 'ProvisioningFailed' },
        { involvedObject: { uid: 'pvc-uid-2' }, reason: 'Provisioning' },
      ],
      true,
      undefined,
    ]);
    const { result } = renderHook(() => usePvcEvents(mockPlan, true));
    const eventsDict = result.current.pvcsEventsDict;
    expect(Object.keys(eventsDict)).toEqual(['pvc-uid-1', 'pvc-uid-2']);
  });

  it('returns an event dictionary containing the events for every pvc', () => {
    mockUseK8sWatchResource.mockReturnValue([
      [
        { involvedObject: { uid: 'pvc-uid-1' }, reason: 'ProvisioningFailed' },
        { involvedObject: { uid: 'pvc-uid-2' }, reason: 'Provisioning' },
      ],
      true,
      undefined,
    ]);
    const { result } = renderHook(() => usePvcEvents(mockPlan, true));
    const eventsDict = result.current.pvcsEventsDict;
    expect(eventsDict['pvc-uid-1'][0].reason).toEqual('ProvisioningFailed');
    expect(eventsDict['pvc-uid-2'][0].reason).toEqual('Provisioning');
  });
});
