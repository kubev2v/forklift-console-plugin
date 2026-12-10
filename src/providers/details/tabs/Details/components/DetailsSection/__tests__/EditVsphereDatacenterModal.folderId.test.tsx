import { mockI18n } from '@test-utils/mockI18n';

mockI18n();

import type { V1beta1Provider } from '@forklift-ui/types';
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import EditVsphereDatacenterModal from '../EditVsphereDatacenterModal';

const mockPatch = jest.fn().mockResolvedValue({});
const folder = { datacenter: 'dc-1', id: 'group-v20', path: '/DC1/vm/DC2' };
const mockFolderInventory = jest.fn();

jest.mock('@openshift-console/dynamic-plugin-sdk', () => ({
  k8sPatch: (...args: unknown[]): unknown => mockPatch(...args),
}));
jest.mock('@utils/hooks/useProviderInventory', () => ({
  __esModule: true,
  default: ({ subPath }: { subPath: string }): unknown =>
    subPath === 'datacenters?detail=1'
      ? {
          inventory: [
            { id: 'dc-1', name: 'DC1' },
            { id: 'dc-2', name: 'DC2' },
          ],
        }
      : mockFolderInventory(subPath),
}));

const props = {
  closeOverlay: jest.fn(),
  resource: {
    apiVersion: 'forklift.konveyor.io/v1beta1',
    kind: 'Provider',
    spec: {
      secret: { name: 'source' },
      settings: { copyApplianceFolder: 'group-v20' },
      type: 'vsphere',
    },
  } satisfies V1beta1Provider,
};

it('keeps placement when scoping to the datacenter owning the saved folder ID', async () => {
  const user = userEvent.setup();
  mockFolderInventory.mockReturnValue({ inventory: null, loading: true });
  const view = render(<EditVsphereDatacenterModal {...props} />);
  await user.click(screen.getByPlaceholderText('All datacenters'));
  await user.click(screen.getByRole('option', { name: 'DC1' }));
  expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  expect(mockFolderInventory).toHaveBeenCalledWith('folders/group-v20');

  mockFolderInventory.mockReturnValue({ inventory: folder, loading: false });
  view.rerender(<EditVsphereDatacenterModal {...props} />);
  expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Save' }));
  expect(mockPatch).toHaveBeenCalledWith(
    expect.objectContaining({
      data: [{ op: 'add', path: '/spec/settings/datacenter', value: 'DC1' }],
    }),
  );
});

it('recognizes a different owning datacenter even when its name occurs in the folder path', async () => {
  const user = userEvent.setup();
  mockFolderInventory.mockReturnValue({ inventory: folder, loading: false });
  render(<EditVsphereDatacenterModal {...props} />);
  await user.click(screen.getByPlaceholderText('All datacenters'));
  await user.click(screen.getByRole('option', { name: 'DC2' }));
  expect(screen.getByTestId('reset-copy-appliance-placement-checkbox')).toBeChecked();
});

it('requires explicit reset when inventory cannot verify the folder ID', async () => {
  const user = userEvent.setup();
  mockFolderInventory.mockReturnValue({
    error: new Error('Not found'),
    inventory: null,
    loading: false,
  });
  render(<EditVsphereDatacenterModal {...props} />);
  await user.click(screen.getByPlaceholderText('All datacenters'));
  await user.click(screen.getByRole('option', { name: 'DC2' }));
  expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  await user.click(screen.getByTestId('reset-copy-appliance-placement-checkbox'));
  expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled();
});
