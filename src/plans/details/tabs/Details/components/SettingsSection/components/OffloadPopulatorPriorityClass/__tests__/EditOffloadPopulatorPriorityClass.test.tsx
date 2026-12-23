import { mockI18n } from '@test-utils/mockI18n';

mockI18n();

import { PlanModel, type V1beta1Plan } from '@forklift-ui/types';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import type { usePriorityClasses } from '@utils/hooks/usePriorityClasses';

import { PLAN_OFFLOAD_POPULATOR_PRIORITY_CLASS_PATH } from '../constants';
import EditOffloadPopulatorPriorityClass from '../EditOffloadPopulatorPriorityClass';

const mockK8sPatch = jest.fn((..._args: unknown[]): Promise<unknown> => Promise.resolve({}));
jest.mock('@openshift-console/dynamic-plugin-sdk', () => ({
  k8sPatch: (...args: unknown[]): unknown => mockK8sPatch(...args),
}));

const defaultClasses = (): ReturnType<typeof usePriorityClasses> => ({
  loaded: true,
  loadError: null,
  priorityClasses: ['high-priority'],
});
const mockUsePriorityClasses = jest.fn(defaultClasses);
jest.mock('@utils/hooks/usePriorityClasses', () => ({
  usePriorityClasses: (): ReturnType<typeof mockUsePriorityClasses> => mockUsePriorityClasses(),
}));

const closeOverlay = jest.fn();

const plan = {
  metadata: { name: 'plan', namespace: 'test-ns' },
  spec: { offloadPopulatorPriorityClassName: 'high-priority' },
} as unknown as V1beta1Plan;

const renderModal = (): ReturnType<typeof render> =>
  render(<EditOffloadPopulatorPriorityClass closeOverlay={closeOverlay} resource={plan} />);

describe('EditOffloadPopulatorPriorityClass', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUsePriorityClasses.mockImplementation(defaultClasses);
  });

  it('renders the title, label, help toggle, and both options', async () => {
    const user = userEvent.setup();
    renderModal();

    expect(screen.getByText('Edit priority class')).toBeInTheDocument();
    expect(screen.getByText('Offload populator pod priority class')).toBeInTheDocument();
    expect(screen.getByTestId('edit-offload-populator-priority-class-help')).toBeInTheDocument();

    await user.click(screen.getByTestId('offload-populator-priority-class-select'));

    expect(screen.getByRole('option', { name: 'Cluster default' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'high-priority' })).toBeInTheDocument();
  });

  it('disables selection and confirmation while loading', () => {
    mockUsePriorityClasses.mockReturnValue({
      loaded: false,
      loadError: null,
      priorityClasses: [],
    });
    renderModal();
    expect(screen.getByTestId('offload-populator-priority-class-select')).toBeDisabled();
    expect(screen.getByTestId('modal-confirm-button')).toBeDisabled();
  });

  it('allows clearing after a 403 and retrying a failed patch', async () => {
    const user = userEvent.setup();
    mockUsePriorityClasses.mockReturnValue({
      loaded: false,
      loadError: new Error('403 Forbidden'),
      priorityClasses: [],
    });
    mockK8sPatch.mockRejectedValueOnce(new Error('Patch failed'));
    renderModal();
    expect(
      screen.getByText(
        'Could not load priority classes. You can still clear the current selection.',
      ),
    ).toBeInTheDocument();
    await user.click(screen.getByTestId('offload-populator-priority-class-select'));
    await user.click(screen.getByRole('option', { name: 'Cluster default' }));
    const save = screen.getByTestId('modal-confirm-button');
    await user.click(save);
    expect(await screen.findByText('Patch failed')).toBeInTheDocument();
    expect(closeOverlay).not.toHaveBeenCalled();
    expect(mockK8sPatch).toHaveBeenCalledTimes(1);
    expect(save).toBeEnabled();
    await user.click(save);
    await waitFor(() => {
      expect(closeOverlay).toHaveBeenCalledTimes(1);
    });
    expect(mockK8sPatch).toHaveBeenCalledTimes(2);
    expect(mockK8sPatch.mock.calls[1]).toEqual(mockK8sPatch.mock.calls[0]);
    expect(mockK8sPatch).toHaveBeenLastCalledWith(
      expect.objectContaining({
        data: [{ op: 'remove', path: PLAN_OFFLOAD_POPULATOR_PRIORITY_CLASS_PATH }],
      }),
    );
  });

  it('removes the priority class when the Cluster default option is confirmed', async () => {
    const user = userEvent.setup();
    renderModal();

    await user.click(screen.getByTestId('offload-populator-priority-class-select'));
    await user.click(screen.getByRole('option', { name: 'Cluster default' }));
    await user.click(screen.getByTestId('modal-confirm-button'));

    await waitFor(() => {
      expect(mockK8sPatch).toHaveBeenCalledTimes(1);
    });

    const [patchArgs] = mockK8sPatch.mock.calls[0] as [
      { data: Record<string, unknown>[]; model: unknown; resource: unknown },
    ];

    expect(patchArgs.data).toEqual([
      { op: 'remove', path: PLAN_OFFLOAD_POPULATOR_PRIORITY_CLASS_PATH },
    ]);
    expect(patchArgs.data[0]).not.toHaveProperty('value');
    expect(patchArgs.model).toBe(PlanModel);
    expect(patchArgs.resource).toBe(plan);
    expect(closeOverlay).toHaveBeenCalled();
  });
});
