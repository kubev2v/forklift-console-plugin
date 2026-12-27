import type { V1beta1Plan } from '@forklift-ui/types';
import { describe, expect, it, jest } from '@jest/globals';

import { MigrationTypeValue } from '../../steps/migration-type/constants';
import { createPlan } from '../createPlan';

const mockCreate = jest.fn(async ({ data }: { data: V1beta1Plan }) => Promise.resolve(data));
jest.mock('@openshift-console/dynamic-plugin-sdk', () => ({
  k8sCreate: async (args: { data: V1beta1Plan }) => mockCreate(args),
}));

describe('createPlan priority class', () => {
  it.each<['vsphere' | 'ovirt', string | undefined, string | undefined]>([
    ['vsphere', 'high', 'high'],
    ['vsphere', '', undefined],
    ['vsphere', undefined, undefined],
    ['ovirt', 'stale', undefined],
  ])('serializes %s priority class %s', async (type, value, expected) => {
    const ref = { apiVersion: 'forklift.konveyor.io/v1beta1', kind: 'Provider' };
    await createPlan({
      migrationType: MigrationTypeValue.Cold,
      networkMap: { ...ref, kind: 'NetworkMap' },
      offloadPopulatorPriorityClassName: value,
      planName: 'plan',
      planProject: 'ns',
      sourceProvider: { ...ref, spec: { secret: { name: 'provider', namespace: 'ns' }, type } },
      storageMap: { ...ref, kind: 'StorageMap' },
      targetPowerState: 'on',
      targetProject: 'target',
      targetProvider: ref,
      vms: [],
    });
    const spec = mockCreate.mock.lastCall?.[0].data.spec;
    if (expected) {
      expect(spec).toHaveProperty('offloadPopulatorPriorityClassName', expected);
    } else {
      expect(spec).not.toHaveProperty('offloadPopulatorPriorityClassName');
    }
  });
});
