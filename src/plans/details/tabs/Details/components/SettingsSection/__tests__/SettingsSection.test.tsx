import type { V1beta1Plan } from '@forklift-ui/types';
import { describe, expect, it } from '@jest/globals';
import { render, screen, within } from '@testing-library/react';
import { FEATURE_NAMES } from '@utils/constants';

import SettingsSection from '../SettingsSection';

const mockProvider = jest.fn();
const mockWatch = jest.fn();
const mockAccess = jest.fn();
const mockEditable = jest.fn();
jest.mock('../../../../../hooks/usePlanSourceProvider', () => () => mockProvider());
jest.mock('@utils/hooks/useGetDeleteAndEditAccessReview', () => () => mockAccess());
jest.mock('src/plans/details/components/PlanStatus/utils/utils', () => ({
  isPlanEditable: () => mockEditable(),
}));
jest.mock('src/plans/details/utils/utils', () => ({ getPlanMigrationType: () => 'cold' }));
jest.mock('@openshift-console/dynamic-plugin-sdk', () => ({
  useModal: jest.fn(),
  useK8sWatchResource: () => mockWatch(),
}));
jest.mock('@utils/namespaces', () => ({ getDefaultNamespace: () => 'openshift-mtv' }));
jest.mock('../components/ConvertorAffinity/ConvertorAffinityDetailsItem', () => () => null);
jest.mock('../components/ConvertorLabels/ConvertorLabelsDetailsItem', () => () => null);
jest.mock('../components/ConvertorNodeSelector/ConvertorNodeSelectorDetailsItem', () => () => null);
jest.mock('../components/GuestConversion/GuestConversionDetailsItem', () => () => null);
jest.mock('../components/NetworkNameTemplate/NetworkNameTemplateDetailsItem', () => () => null);
jest.mock('../components/PlanMigrateSharedDisks/MigrateSharedDisksDetailsItem', () => () => null);
jest.mock('../components/PlanTransferNetwork/TransferNetworkDetailsItem', () => () => null);
jest.mock(
  '../components/PreserveClusterCpuModel/PreserveClusterCpuModelDetailsItem',
  () => () => null,
);
jest.mock('../components/PreserveStaticIPs/PreserveStaticIPsDetailsItem', () => () => null);
jest.mock('../components/PVCNameTemplate/PVCNameTemplateDetailsItem', () => () => null);
jest.mock('../components/RootDisk/RootDiskDetailsItem', () => () => null);
jest.mock(
  '../components/SetLUKSEncryptionPasswords/SetLUKSEncryptionPasswordsDetailsItem',
  () => () => null,
);
jest.mock('../components/TargetAffinity/TargetAffinityDetailsItem', () => () => null);
jest.mock('../components/TargetLabels/TargetLabelsDetailsItem', () => () => null);
jest.mock('../components/TargetNodeSelector/TargetNodeSelectorDetailsItem', () => () => null);
jest.mock('../components/TargetPowerState/TargetPowerStateDetailsItem', () => () => null);
jest.mock('../components/VolumeNameTemplate/VolumeNameTemplateDetailsItem', () => () => null);
jest.mock('../components/XfsCompatibility/XfsCompatibilityDetailsItem', () => () => null);

const renderSettings = (
  type: string,
  enabled: boolean | undefined,
  value?: string,
  canPatch = true,
  editable = true,
): void => {
  mockWatch.mockReturnValue([[{ spec: { [FEATURE_NAMES.COPY_OFFLOAD]: enabled } }], true, null]);
  mockProvider.mockReturnValue({ sourceProvider: { spec: { type } } });
  mockAccess.mockReturnValue({ canPatch });
  mockEditable.mockReturnValue(editable);
  const plan = { spec: { offloadPopulatorPriorityClassName: value } } as V1beta1Plan;
  render(<SettingsSection plan={plan} />);
};
const rowId = 'offload-populator-priority-class-detail-item';
describe('SettingsSection priority class', () => {
  it.each([true, undefined])('shows the default with copy offload %s', (enabled) => {
    renderSettings('vsphere', enabled);
    expect(screen.getByTestId(rowId)).toHaveTextContent('Cluster default');
  });
  it('hides an unset value when explicitly disabled', () => {
    renderSettings('vsphere', false);
    expect(screen.queryByTestId(rowId)).not.toBeInTheDocument();
  });
  it('hides the row for other providers', () => {
    renderSettings('ovirt', true, 'high');
    expect(screen.queryByTestId(rowId)).not.toBeInTheDocument();
  });
  it.each([
    [true, true],
    [true, false],
    [false, true],
  ])('keeps stored values visible with patch=%s and editable=%s', (patch, editable) => {
    renderSettings('vsphere', false, 'high', patch, editable);
    const row = screen.getByTestId(rowId);
    expect(within(row).getByRole('definition')).toHaveTextContent('high');
    expect(Boolean(within(row).queryByRole('button', { name: '' }))).toBe(patch && editable);
  });
});
