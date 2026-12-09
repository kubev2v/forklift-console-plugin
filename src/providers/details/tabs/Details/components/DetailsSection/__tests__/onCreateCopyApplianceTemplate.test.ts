import type { V1beta1CopyApplianceTemplate, V1beta1Provider } from '@forklift-ui/types';

const mockK8sCreate = jest.fn<Promise<V1beta1CopyApplianceTemplate>, [unknown]>();
const mockK8sGet = jest.fn<Promise<V1beta1CopyApplianceTemplate>, [unknown]>();
const mockK8sPatch = jest.fn<Promise<V1beta1Provider>, [unknown]>();

jest.mock('@openshift-console/dynamic-plugin-sdk', (): unknown => ({
  k8sCreate: (options: unknown) => mockK8sCreate(options),
  k8sGet: (options: unknown) => mockK8sGet(options),
  k8sPatch: (options: unknown) => mockK8sPatch(options),
}));

import { CopyApplianceTemplateModel } from '@forklift-ui/types';

import onCreateCopyApplianceTemplate from '../onCreateCopyApplianceTemplate';

const placement = {
  datastore: 'datastore-41',
  folder: 'group-v20',
  network: 'network-77',
  resourcePool: 'resgroup-75',
};
const provider = {
  apiVersion: 'forklift.konveyor.io/v1beta1',
  kind: 'Provider',
  metadata: { name: 'source', namespace: 'ns', uid: 'provider-uid' },
  spec: {
    secret: { name: 'source-secret', namespace: 'ns' },
    settings: {
      copyApplianceDatastore: placement.datastore,
      copyApplianceFolder: placement.folder,
      copyApplianceNetwork: placement.network,
      copyApplianceResourcePool: placement.resourcePool,
    },
    type: 'vsphere',
  },
} as V1beta1Provider;
const template = {
  apiVersion: 'forklift.konveyor.io/v1beta1',
  kind: 'CopyApplianceTemplate',
  metadata: {
    name: 'source-copy-appliance-template',
    namespace: 'ns',
    ownerReferences: [
      {
        apiVersion: 'forklift.konveyor.io/v1beta1',
        kind: 'Provider',
        name: 'source',
        uid: 'provider-uid',
      },
    ],
  },
  spec: {
    baseDisk: {},
    datastore: { id: placement.datastore },
    folder: { id: placement.folder },
    network: { id: placement.network },
    provider: { name: 'source', namespace: 'ns' },
    resourcePool: { id: placement.resourcePool },
    templateName: 'source-copy-appliance-template',
  },
} satisfies V1beta1CopyApplianceTemplate;

describe('onCreateCopyApplianceTemplate', () => {
  beforeEach(() => {
    mockK8sCreate.mockReset();
    mockK8sGet.mockReset();
    mockK8sPatch.mockReset();
  });

  it('recovers the owned template when the create response is lost', async () => {
    mockK8sCreate.mockRejectedValueOnce(new Error('response lost'));
    mockK8sGet.mockResolvedValueOnce(template);

    await expect(onCreateCopyApplianceTemplate(provider, placement)).resolves.toBe(template);
    expect(mockK8sCreate).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ spec: template.spec }) }),
    );
    expect(mockK8sGet).toHaveBeenCalledWith({
      model: CopyApplianceTemplateModel,
      name: 'source-copy-appliance-template',
      ns: 'ns',
    });
  });

  it('accepts the owned template after a retry receives a conflict', async () => {
    mockK8sCreate.mockRejectedValueOnce(new Error('response lost'));
    mockK8sGet.mockRejectedValueOnce({ code: 404 });
    mockK8sCreate.mockRejectedValueOnce({ code: 409 });
    mockK8sGet.mockResolvedValueOnce(template);

    await expect(onCreateCopyApplianceTemplate(provider, placement)).rejects.toThrow(
      'response lost',
    );
    await expect(onCreateCopyApplianceTemplate(provider, placement)).resolves.toBe(template);
    expect(mockK8sCreate).toHaveBeenCalledTimes(2);
  });

  it('rejects an A to B retry when the persisted template still has placement A', async () => {
    mockK8sCreate.mockRejectedValueOnce(new Error('response lost'));
    mockK8sGet.mockRejectedValueOnce({ code: 404 });
    mockK8sCreate.mockRejectedValueOnce({ code: 409 });
    mockK8sGet.mockResolvedValueOnce(template);

    await expect(onCreateCopyApplianceTemplate(provider, placement)).rejects.toThrow(
      'response lost',
    );
    await expect(
      onCreateCopyApplianceTemplate(provider, { ...placement, resourcePool: '' }),
    ).rejects.toEqual({ code: 409 });
    expect(mockK8sCreate).toHaveBeenCalledTimes(2);
  });

  it('preserves the create error when the named template belongs to another Provider', async () => {
    const conflict = { code: 409 };
    mockK8sCreate.mockRejectedValueOnce(conflict);
    mockK8sGet.mockResolvedValueOnce({
      ...template,
      metadata: {
        ...template.metadata,
        ownerReferences: [{ kind: 'Provider', name: 'source', uid: 'other-uid' }],
      },
    } as V1beta1CopyApplianceTemplate);

    await expect(onCreateCopyApplianceTemplate(provider, placement)).rejects.toBe(conflict);
  });

  it('omits a default pool from the template and removes the provider override', async () => {
    await onCreateCopyApplianceTemplate(provider, { ...placement, resourcePool: '' });
    expect(mockK8sPatch).toHaveBeenCalledWith(
      expect.objectContaining({
        data: [{ op: 'remove', path: '/spec/settings/copyApplianceResourcePool' }],
      }),
    );
    expect(mockK8sCreate.mock.calls[0][0]).not.toHaveProperty('data.spec.resourcePool');
  });
});
