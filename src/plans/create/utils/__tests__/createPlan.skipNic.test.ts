import { describe, expect, it, jest } from '@jest/globals';

jest.mock('@openshift-console/dynamic-plugin-sdk', () => ({
  k8sCreate: jest.fn(),
}));

import { k8sCreate } from '@openshift-console/dynamic-plugin-sdk';
import { PROVIDER_TYPES } from '@utils/providers/constants';

import { MigrationTypeValue } from '../../steps/migration-type/constants';
import { createPlan } from '../createPlan';

const mockK8sCreate = k8sCreate as unknown as jest.Mock;

type CreatedSpec = { skipNicMacAddress?: boolean; skipNicPciAddress?: boolean };

const buildProvider = (type: string): never =>
  ({
    apiVersion: 'forklift.konveyor.io/v1beta1',
    kind: 'Provider',
    metadata: { name: type, namespace: 'ns', uid: type },
    spec: { type },
  }) as never;

const buildMap = (kind: string): never =>
  ({
    apiVersion: 'forklift.konveyor.io/v1beta1',
    kind,
    metadata: { name: kind.toLowerCase(), namespace: 'ns', uid: kind },
  }) as never;

describe('createPlan - skip NIC address settings', () => {
  it('writes both fields for a vSphere source when they are true', async () => {
    mockK8sCreate.mockImplementation((...args: unknown[]) => {
      const [{ data }] = args as [{ data: Record<string, unknown> }];
      return Promise.resolve(data);
    });

    await createPlan({
      migrationType: MigrationTypeValue.Cold,
      networkMap: buildMap('NetworkMap'),
      planName: 'plan-1',
      planProject: 'ns',
      skipNicMacAddress: true,
      skipNicPciAddress: true,
      sourceProvider: buildProvider(PROVIDER_TYPES.vsphere),
      storageMap: buildMap('StorageMap'),
      targetPowerState: 'on',
      targetProject: 'target-ns',
      targetProvider: buildProvider(PROVIDER_TYPES.openshift),
      vms: [],
    });

    const [[{ data }]] = mockK8sCreate.mock.calls as [[{ data: { spec: CreatedSpec } }]];
    expect(data.spec.skipNicMacAddress).toBe(true);
    expect(data.spec.skipNicPciAddress).toBe(true);
  });
});
