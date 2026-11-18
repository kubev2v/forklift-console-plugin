import type { FC } from 'react';
import { Controller, useWatch } from 'react-hook-form';

import WizardStepContainer from '@components/common/WizardStepContainer';
import { Flex, FlexItem, Form, Radio, Stack } from '@patternfly/react-core';
import { FEATURE_NAMES } from '@utils/constants';
import { useFeatureFlags } from '@utils/hooks/useFeatureFlags';
import { useForkliftTranslation } from '@utils/i18n';
import { PROVIDER_TYPES } from '@utils/providers/constants';

import { planStepNames, PlanWizardStepId } from '../../constants';
import { useCreatePlanFormContext } from '../../hooks/useCreatePlanFormContext';
import { hasLiveMigrationProviderType } from '../../utils/hasLiveMigrationProviderType';
import { GeneralFormFieldId } from '../general-information/constants';
import { MigrationTypeFieldId, MigrationTypeValue } from '../migration-type/constants';

import {
  DiskDecryptionType,
  DiskDecryptionTypeLabels,
  OtherSettingsFormFieldId,
} from './constants';
import DiskPassPhraseFieldTable from './DiskPassPhraseFieldTable';
import ExistingLUKSSecretField from './ExistingLUKSSecretField';
import InstanceTypeField from './InstanceTypeField';
import NBDEClevisField from './NBDEClevisField';
import OffloadPopulatorPriorityClassField from './OffloadPopulatorPriorityClassField';
import PreserveStaticIpsField from './PreserveStaticIpsField';
import RootDeviceField from './RootDeviceField';
import SharedDisksField from './SharedDisksField';
import SkipNicMacAddressField from './SkipNicMacAddressField';
import SkipNicPciAddressField from './SkipNicPciAddressField';
import TargetPowerStateField from './TargetPowerStateField';
import TransferNetworkField from './TransferNetworkField';

const OtherSettingsStep: FC<{ isLiveMigrationFeatureEnabled: boolean }> = ({
  isLiveMigrationFeatureEnabled,
}) => {
  const { t } = useForkliftTranslation();
  const { control } = useCreatePlanFormContext();
  const { isFeatureEnabled } = useFeatureFlags();
  const [sourceProvider, nbdeClevis, migrationType] = useWatch({
    control,
    name: [
      GeneralFormFieldId.SourceProvider,
      OtherSettingsFormFieldId.NBDEClevis,
      MigrationTypeFieldId.MigrationType,
    ],
  });
  const isVsphere = sourceProvider?.spec?.type === PROVIDER_TYPES.vsphere;
  const isCopyOffloadEnabled = isFeatureEnabled(FEATURE_NAMES.COPY_OFFLOAD);

  const isTransferNetworkVisible =
    !hasLiveMigrationProviderType(sourceProvider) ||
    !isLiveMigrationFeatureEnabled ||
    migrationType !== MigrationTypeValue.Live;

  return (
    <WizardStepContainer title={planStepNames[PlanWizardStepId.OtherSettings]}>
      <Form>
        {isVsphere && (
          <>
            <NBDEClevisField />
            {!nbdeClevis && (
              <Controller
                control={control}
                name={OtherSettingsFormFieldId.DiskDecryptionType}
                render={({ field: diskDecryptionTypeField }) => (
                  <Flex direction={{ default: 'column' }} spaceItems={{ default: 'spaceItemsLg' }}>
                    <FlexItem>
                      <Stack hasGutter>
                        <Radio
                          data-testid="use-existing-luks-secret-radio"
                          description={t(
                            'Select a pre-existing secret containing LUKS or BitLocker decryption keys.',
                          )}
                          id={DiskDecryptionType.Existing}
                          isChecked={diskDecryptionTypeField.value === DiskDecryptionType.Existing}
                          label={DiskDecryptionTypeLabels[DiskDecryptionType.Existing]}
                          name={OtherSettingsFormFieldId.DiskDecryptionType}
                          onChange={() => {
                            diskDecryptionTypeField.onChange(DiskDecryptionType.Existing);
                          }}
                          value={DiskDecryptionType.Existing}
                        />

                        {diskDecryptionTypeField.value === DiskDecryptionType.Existing && (
                          <ExistingLUKSSecretField />
                        )}
                      </Stack>
                    </FlexItem>

                    <FlexItem>
                      <Stack hasGutter>
                        <Radio
                          data-testid="use-new-passphrases-radio"
                          description={t(
                            'Provide passphrases that will be stored in a new secret owned by this plan.',
                          )}
                          id={DiskDecryptionType.New}
                          isChecked={diskDecryptionTypeField.value === DiskDecryptionType.New}
                          label={DiskDecryptionTypeLabels[DiskDecryptionType.New]}
                          name={OtherSettingsFormFieldId.DiskDecryptionType}
                          onChange={() => {
                            diskDecryptionTypeField.onChange(DiskDecryptionType.New);
                          }}
                          value={DiskDecryptionType.New}
                        />

                        {diskDecryptionTypeField.value === DiskDecryptionType.New && (
                          <DiskPassPhraseFieldTable />
                        )}
                      </Stack>
                    </FlexItem>
                  </Flex>
                )}
              />
            )}
          </>
        )}

        {isTransferNetworkVisible && <TransferNetworkField />}

        {isVsphere && (
          <>
            <PreserveStaticIpsField />
            <SkipNicMacAddressField />
            <SkipNicPciAddressField />
            <RootDeviceField />
            <SharedDisksField />
            {isCopyOffloadEnabled && <OffloadPopulatorPriorityClassField />}
          </>
        )}

        <TargetPowerStateField />

        <InstanceTypeField />
      </Form>
    </WizardStepContainer>
  );
};

export default OtherSettingsStep;
