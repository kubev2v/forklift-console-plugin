import type { FC, ReactElement } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';

import { beforeEach, describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { OtherSettingsFormFieldId } from '../constants';
import SkipNicMacAddressField from '../SkipNicMacAddressField';
import SkipNicPciAddressField from '../SkipNicPciAddressField';

const mockUseCreatePlanFormContext = jest.fn();
jest.mock('../../../hooks/useCreatePlanFormContext', () => ({
  useCreatePlanFormContext: (): ReturnType<typeof mockUseCreatePlanFormContext> =>
    mockUseCreatePlanFormContext(),
}));

type FieldCase = {
  Field: FC;
  fieldId: OtherSettingsFormFieldId;
  label: string;
};

const FIELD_CASES: FieldCase[] = [
  {
    Field: SkipNicMacAddressField,
    fieldId: OtherSettingsFormFieldId.SkipNicMacAddress,
    label: 'Skip NIC MAC address',
  },
  {
    Field: SkipNicPciAddressField,
    fieldId: OtherSettingsFormFieldId.SkipNicPciAddress,
    label: 'Skip NIC PCI address',
  },
];

const FormValue = ({ fieldId }: { fieldId: OtherSettingsFormFieldId }): ReactElement => {
  const value = useWatch({ name: fieldId });
  return <div data-testid="form-value">{String(value)}</div>;
};

const TestWrapper = ({ Field, fieldId }: Omit<FieldCase, 'label'>): ReactElement => {
  const methods = useForm({ defaultValues: { [fieldId]: false } });
  mockUseCreatePlanFormContext.mockReturnValue({ control: methods.control });

  return (
    <FormProvider {...methods}>
      <Field />
      <FormValue fieldId={fieldId} />
    </FormProvider>
  );
};

describe('Skip NIC address fields', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it.each(FIELD_CASES)('$label writes the checkbox state to the form', async (fieldCase) => {
    const user = userEvent.setup();
    render(<TestWrapper Field={fieldCase.Field} fieldId={fieldCase.fieldId} />);

    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toHaveAttribute('id', fieldCase.fieldId);
    expect(checkbox).not.toBeChecked();
    expect(screen.getByTestId('form-value')).toHaveTextContent('false');

    await user.click(checkbox);

    expect(checkbox).toBeChecked();
    expect(screen.getByTestId('form-value')).toHaveTextContent('true');
  });
});
