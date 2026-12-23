import { describe, expect, it, jest } from '@jest/globals';
import { mockI18n } from '@test-utils/mockI18n';
import { renderWithForm } from '@test-utils/renderWithForm';
import { screen } from '@testing-library/react';

import OffloadPopulatorPriorityClassField from '../OffloadPopulatorPriorityClassField';

mockI18n();

const mockWatch = jest.fn();
jest.mock('@openshift-console/dynamic-plugin-sdk', () => ({
  useK8sWatchResource: (...args: unknown[]) => mockWatch(...args),
}));

describe('OffloadPopulatorPriorityClassField', () => {
  it('uses cluster-scoped priority classes and defaults to Cluster default for an empty list', () => {
    mockWatch.mockReturnValue([[], true, null]);
    renderWithForm(<OffloadPopulatorPriorityClassField />);
    expect(mockWatch).toHaveBeenCalledWith({
      groupVersionKind: { group: 'scheduling.k8s.io', kind: 'PriorityClass', version: 'v1' },
      isList: true,
    });
    expect(screen.getByTestId('offload-populator-priority-class-help')).toBeInTheDocument();
    expect(screen.getByTestId('offload-populator-priority-class-select')).toHaveTextContent(
      'Cluster default',
    );
  });

  it('keeps the default available during loading and after a forbidden watch', () => {
    mockWatch.mockReturnValue([[], false, null]);
    const { rerender } = renderWithForm(<OffloadPopulatorPriorityClassField />, {
      defaultValues: { offloadPopulatorPriorityClassName: 'stale' },
    });
    expect(screen.getByTestId('offload-populator-priority-class-select')).toBeDisabled();
    mockWatch.mockReturnValue([[], false, new Error('403 Forbidden')]);
    rerender(<OffloadPopulatorPriorityClassField />);
    expect(
      screen.getByText('Could not load priority classes. The cluster default will be used.'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('offload-populator-priority-class-select')).toHaveTextContent(
      'Cluster default',
    );
  });
});
