import { describe, expect, it, jest } from '@jest/globals';
import { mockI18n } from '@test-utils/mockI18n';
import { renderWithForm } from '@test-utils/renderWithForm';
import { screen } from '@testing-library/react';
import { usePriorityClasses } from '@utils/hooks/usePriorityClasses';

import OffloadPopulatorPriorityClassField from '../OffloadPopulatorPriorityClassField';

mockI18n();

jest.mock('@utils/hooks/usePriorityClasses', () => ({
  usePriorityClasses: jest.fn(),
}));

describe('OffloadPopulatorPriorityClassField', () => {
  it('shows the cluster default and help when the cluster has no classes', () => {
    jest
      .mocked(usePriorityClasses)
      .mockReturnValue({ loaded: true, loadError: null, priorityClasses: [] });
    renderWithForm(<OffloadPopulatorPriorityClassField />);
    expect(screen.getByTestId('offload-populator-priority-class-help')).toBeInTheDocument();
    expect(screen.getByTestId('offload-populator-priority-class-select')).toHaveTextContent(
      'Cluster default',
    );
  });

  it('keeps the default when listing priority classes is forbidden', () => {
    jest.mocked(usePriorityClasses).mockReturnValue({
      loaded: false,
      loadError: new Error('403 Forbidden'),
      priorityClasses: [],
    });
    renderWithForm(<OffloadPopulatorPriorityClassField />, {
      defaultValues: { offloadPopulatorPriorityClassName: 'stale-class' },
    });
    expect(screen.getByTestId('offload-populator-priority-class-select')).toHaveTextContent(
      'Cluster default',
    );
    expect(screen.getByTestId('offload-populator-priority-class-select')).toBeDisabled();
    expect(
      screen.getByText('Could not load priority classes. The cluster default will be used.'),
    ).toBeInTheDocument();
  });
});
