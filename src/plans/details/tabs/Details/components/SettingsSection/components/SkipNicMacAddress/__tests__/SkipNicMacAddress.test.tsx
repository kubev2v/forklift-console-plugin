import type { V1beta1Plan } from '@forklift-ui/types';
import { describe, expect, it } from '@jest/globals';
import { render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import EditPlanSkipNicMacAddress from '../EditPlanSkipNicMacAddress';
import SkipNicMacAddressDetailsItem from '../SkipNicMacAddressDetailsItem';

jest.mock('src/plans/details/components/PlanStatus/utils/planStatusPermissions', () => ({
  isPlanEditable: (): boolean => true,
}));

jest.mock('@openshift-console/dynamic-plugin-sdk', () => ({
  useOverlay: (): jest.Mock => jest.fn(),
}));

const mockPatchPlanSpec = jest.fn();
jest.mock('../../../utils/patchPlanSpec', () => ({
  patchPlanSpec: (...args: unknown[]): unknown => mockPatchPlanSpec(...args),
}));

const buildPlan = (spec: Record<string, unknown> = {}): V1beta1Plan =>
  ({ metadata: { name: 'plan', namespace: 'ns' }, spec }) as unknown as V1beta1Plan;

describe('SkipNicMacAddress', () => {
  it('shows the skip label when the plan skips the NIC MAC address', () => {
    render(
      <SkipNicMacAddressDetailsItem
        canPatch
        plan={buildPlan({ skipNicMacAddress: true })}
        shouldRender
      />,
    );

    // Once as the row title and once as the value label
    expect(screen.getAllByText('Skip NIC MAC address')).toHaveLength(2);
  });

  it('patches the plan and closes the modal on save', async () => {
    const user = userEvent.setup();
    const closeOverlay = jest.fn();
    const plan = buildPlan();
    mockPatchPlanSpec.mockResolvedValue({});
    render(<EditPlanSkipNicMacAddress closeOverlay={closeOverlay} resource={plan} />);

    await user.click(screen.getByTestId('skip-nic-mac-address-checkbox'));
    await user.click(screen.getByTestId('modal-confirm-button'));

    await waitFor(() => {
      expect(closeOverlay).toHaveBeenCalled();
    });
    expect(mockPatchPlanSpec).toHaveBeenCalledWith({
      currentValue: undefined,
      newValue: true,
      path: '/spec/skipNicMacAddress',
      plan,
    });
  });
});
