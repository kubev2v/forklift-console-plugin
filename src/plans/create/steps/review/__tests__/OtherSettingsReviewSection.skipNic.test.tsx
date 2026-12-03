import type { ReactElement } from 'react';
import { FormProvider, useForm } from 'react-hook-form';

import { beforeEach, describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import { PROVIDER_TYPES } from '@utils/providers/constants';

import { GeneralFormFieldId } from '../../general-information/constants';
import { DiskDecryptionType, OtherSettingsFormFieldId } from '../../other-settings/constants';
import OtherSettingsReviewSection from '../OtherSettingsReviewSection';

const mockUseCreatePlanFormContext = jest.fn();
jest.mock('../../../hooks/useCreatePlanFormContext', () => ({
  useCreatePlanFormContext: (): ReturnType<typeof mockUseCreatePlanFormContext> =>
    mockUseCreatePlanFormContext(),
}));

jest.mock('@utils/hooks/useFeatureFlags', () => ({
  useFeatureFlags: (): { isFeatureEnabled: () => boolean } => ({
    isFeatureEnabled: (): boolean => false,
  }),
}));

jest.mock('@patternfly/react-core', () => ({
  ...jest.requireActual('@patternfly/react-core'),
  useWizardContext: (): { goToStepById: jest.Mock } => ({ goToStepById: jest.fn() }),
}));

const TestWrapper = (): ReactElement => {
  const methods = useForm({
    defaultValues: {
      [GeneralFormFieldId.SourceProvider]: { spec: { type: PROVIDER_TYPES.vsphere } },
      [OtherSettingsFormFieldId.DiskDecryptionPassPhrases]: [],
      [OtherSettingsFormFieldId.DiskDecryptionType]: DiskDecryptionType.New,
      [OtherSettingsFormFieldId.SkipNicMacAddress]: true,
      [OtherSettingsFormFieldId.SkipNicPciAddress]: false,
      [OtherSettingsFormFieldId.TargetPowerState]: { label: 'Running' },
    },
  });

  mockUseCreatePlanFormContext.mockReturnValue({ control: methods.control });

  return (
    <FormProvider {...methods}>
      <OtherSettingsReviewSection isLiveMigrationFeatureEnabled={false} />
    </FormProvider>
  );
};

describe('OtherSettingsReviewSection - skip NIC address settings', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows the selected skip NIC address settings for vSphere', () => {
    render(<TestWrapper />);

    expect(screen.getByTestId('review-skip-nic-mac-address')).toHaveTextContent('Enabled');
    expect(screen.getByTestId('review-skip-nic-pci-address')).toHaveTextContent('Disabled');
  });
});
