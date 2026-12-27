import type { V1beta1Plan } from '@forklift-ui/types';
import { describe, expect, it } from '@jest/globals';
import { mockI18n } from '@test-utils/mockI18n';
import { render, screen, within } from '@testing-library/react';
import { FEATURE_NAMES } from '@utils/constants';

import SettingsSection from '../SettingsSection';

mockI18n();

const mockAccess = jest.fn();
const mockProvider = jest.fn();
const mockEnabled = jest.fn();
const mockOverlay = jest.fn();
jest.mock(
  'src/utils/hooks/useGetDeleteAndEditAccessReview',
  () =>
    (options: unknown): unknown =>
      mockAccess(options),
);
jest.mock('../../../../../hooks/usePlanSourceProvider', () => (): unknown => mockProvider());
jest.mock('@utils/hooks/useFeatureFlags', () => ({
  useFeatureFlags: (): { isFeatureEnabled: typeof mockEnabled } => ({
    isFeatureEnabled: mockEnabled,
  }),
}));
jest.mock('@openshift-console/dynamic-plugin-sdk', () => ({
  useOverlay: (): typeof mockOverlay => mockOverlay,
}));
jest.mock('src/plans/details/components/PlanStatus/utils/planStatusPermissions', () => ({
  isPlanEditable: (): boolean => true,
}));
jest.mock('../components/ConvertorAffinity/ConvertorAffinityDetailsItem', () => (): null => null);
jest.mock('../components/ConvertorLabels/ConvertorLabelsDetailsItem', () => (): null => null);
jest.mock(
  '../components/ConvertorNodeSelector/ConvertorNodeSelectorDetailsItem',
  () => (): null => null,
);
jest.mock('../components/GuestConversion/GuestConversionDetailsItem', () => (): null => null);
jest.mock(
  '../components/NetworkNameTemplate/NetworkNameTemplateDetailsItem',
  () => (): null => null,
);
jest.mock(
  '../components/PlanMigrateSharedDisks/MigrateSharedDisksDetailsItem',
  () => (): null => null,
);
jest.mock('../components/PlanTransferNetwork/TransferNetworkDetailsItem', () => (): null => null);
jest.mock(
  '../components/PreserveClusterCpuModel/PreserveClusterCpuModelDetailsItem',
  () => (): null => null,
);
jest.mock('../components/PreserveStaticIPs/PreserveStaticIPsDetailsItem', () => (): null => null);
jest.mock('../components/PVCNameTemplate/PVCNameTemplateDetailsItem', () => (): null => null);
jest.mock('../components/RootDisk/RootDiskDetailsItem', () => (): null => null);
jest.mock(
  '../components/SetLUKSEncryptionPasswords/SetLUKSEncryptionPasswordsDetailsItem',
  () => (): null => null,
);
jest.mock('../components/TargetAffinity/TargetAffinityDetailsItem', () => (): null => null);
jest.mock('../components/TargetLabels/TargetLabelsDetailsItem', () => (): null => null);
jest.mock('../components/TargetNodeSelector/TargetNodeSelectorDetailsItem', () => (): null => null);
jest.mock('../components/TargetPowerState/TargetPowerStateDetailsItem', () => (): null => null);
jest.mock('../components/VolumeNameTemplate/VolumeNameTemplateDetailsItem', () => (): null => null);
jest.mock('../components/XfsCompatibility/XfsCompatibilityDetailsItem', () => (): null => null);

const ROW = 'offload-populator-priority-class-detail-item';
const renderSettings = (
  type: string,
  enabled: boolean,
  priority?: string,
  canPatch = true,
): void => {
  mockProvider.mockReturnValue({ sourceProvider: { spec: { type } } });
  mockAccess.mockReturnValue({ canPatch });
  mockEnabled.mockImplementation((flag: string) => flag === FEATURE_NAMES.COPY_OFFLOAD && enabled);
  const plan: V1beta1Plan = {
    apiVersion: 'forklift.konveyor.io/v1beta1',
    kind: 'Plan',
    metadata: { namespace: 'plans' },
    spec: {
      map: { network: {}, storage: {} },
      offloadPopulatorPriorityClassName: priority,
      provider: { destination: {}, source: {} },
      targetNamespace: 'target',
      vms: [],
    },
  };
  render(<SettingsSection plan={plan} />);
};

describe('SettingsSection priority class', () => {
  it('shows the default for vSphere with copy offload enabled', () => {
    renderSettings('vsphere', true);
    expect(screen.getByTestId(ROW)).toHaveTextContent('Cluster default');
  });

  it('keeps the stored class editable when the flag is disabled', () => {
    renderSettings('vsphere', false, 'high');
    const row = screen.getByTestId(ROW);
    expect(within(row).getByRole('definition')).toHaveTextContent('high');
    expect(within(row).getByRole('button', { name: '' })).toBeEnabled();
  });

  it('does not offer edit without patch access in the plan namespace', () => {
    renderSettings('vsphere', true, 'high', false);
    expect(mockAccess).toHaveBeenLastCalledWith(expect.objectContaining({ namespace: 'plans' }));
    const row = screen.getByTestId(ROW);
    expect(within(row).getByRole('definition')).toHaveTextContent('high');
    expect(within(row).queryByRole('button', { name: '' })).not.toBeInTheDocument();
  });

  it('hides the unset class when the flag is disabled', () => {
    renderSettings('vsphere', false);
    expect(screen.queryByTestId(ROW)).not.toBeInTheDocument();
  });

  it('hides the row for other providers even with a stored value', () => {
    renderSettings('ovirt', true, 'high');
    expect(screen.queryByTestId(ROW)).not.toBeInTheDocument();
  });
});
