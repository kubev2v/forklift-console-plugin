import type { FC } from 'react';
import { useWatch } from 'react-hook-form';

import ExpandableReviewSection from '@components/ExpandableReviewSection/ExpandableReviewSection';
import {
  DescriptionList,
  DescriptionListDescription,
  DescriptionListGroup,
  DescriptionListTerm,
  useWizardContext,
} from '@patternfly/react-core';
import { FEATURE_NAMES } from '@utils/constants';
import { isEmpty } from '@utils/helpers';
import { useFeatureFlags } from '@utils/hooks/useFeatureFlags';
import { useForkliftTranslation } from '@utils/i18n';
import { PROVIDER_TYPES } from '@utils/providers/constants';

import { planStepNames, PlanWizardStepId } from '../../constants';
import { useCreatePlanFormContext } from '../../hooks/useCreatePlanFormContext';
import { hasLiveMigrationProviderType } from '../../utils/hasLiveMigrationProviderType';
import { GeneralFormFieldId } from '../general-information/constants';
import { MigrationTypeFieldId, MigrationTypeValue } from '../migration-type/constants';
import { otherFormFieldLabels, OtherSettingsFormFieldId } from '../other-settings/constants';
import { VmFormFieldId } from '../virtual-machines/constants';

import DiskDecryptionReviewItem from './DiskDecryptionReviewItem';
import VsphereOtherSettingsReviewItems from './VsphereOtherSettingsReviewItems';

const OtherSettingsReviewSection: FC<{ isLiveMigrationFeatureEnabled: boolean }> = ({
  isLiveMigrationFeatureEnabled,
}) => {
  const { t } = useForkliftTranslation();
  const { goToStepById } = useWizardContext();
  const { control } = useCreatePlanFormContext();
  const { isFeatureEnabled } = useFeatureFlags();
  const [
    sourceProvider,
    diskPassPhrases,
    diskDecryptionType,
    existingLUKSSecret,
    nbdeClevis,
    offloadPopulatorPriorityClassName,
    transferNetwork,
    preserveStaticIps,
    skipNicMacAddress,
    skipNicPciAddress,
    rootDevice,
    sharedDisks,
    targetPowerState,
    migrationType,
    instanceTypes,
    vms,
  ] = useWatch({
    control,
    name: [
      GeneralFormFieldId.SourceProvider,
      OtherSettingsFormFieldId.DiskDecryptionPassPhrases,
      OtherSettingsFormFieldId.DiskDecryptionType,
      OtherSettingsFormFieldId.ExistingLUKSSecret,
      OtherSettingsFormFieldId.NBDEClevis,
      OtherSettingsFormFieldId.OffloadPopulatorPriorityClassName,
      OtherSettingsFormFieldId.TransferNetwork,
      OtherSettingsFormFieldId.PreserveStaticIps,
      OtherSettingsFormFieldId.SkipNicMacAddress,
      OtherSettingsFormFieldId.SkipNicPciAddress,
      OtherSettingsFormFieldId.RootDevice,
      OtherSettingsFormFieldId.MigrateSharedDisks,
      OtherSettingsFormFieldId.TargetPowerState,
      MigrationTypeFieldId.MigrationType,
      OtherSettingsFormFieldId.InstanceTypes,
      VmFormFieldId.Vms,
    ],
  });

  const instanceTypeEntries = Object.entries(instanceTypes ?? {}).filter(([, value]) =>
    Boolean(value),
  );
  const isVsphere = sourceProvider?.spec?.type === PROVIDER_TYPES.vsphere;
  const isCopyOffloadEnabled = isFeatureEnabled(FEATURE_NAMES.COPY_OFFLOAD);

  const isTransferNetworkVisible =
    !hasLiveMigrationProviderType(sourceProvider) ||
    !isLiveMigrationFeatureEnabled ||
    migrationType !== MigrationTypeValue.Live;

  return (
    <ExpandableReviewSection
      onEditClick={() => {
        goToStepById(PlanWizardStepId.OtherSettings);
      }}
      testId="review-other-settings-section"
      title={planStepNames[PlanWizardStepId.OtherSettings]}
    >
      <DescriptionList horizontalTermWidthModifier={{ default: '18ch' }} isHorizontal>
        {isVsphere && (
          <>
            <VsphereOtherSettingsReviewItems
              nbdeClevis={nbdeClevis}
              offloadPopulatorPriorityClassName={offloadPopulatorPriorityClassName}
              preserveStaticIps={preserveStaticIps}
              rootDevice={rootDevice}
              sharedDisks={sharedDisks}
              showOffloadPriorityClass={isCopyOffloadEnabled}
              skipNicMacAddress={skipNicMacAddress}
              skipNicPciAddress={skipNicPciAddress}
            />
            <DiskDecryptionReviewItem
              diskDecryptionType={diskDecryptionType}
              diskPassPhrases={diskPassPhrases}
              existingLUKSSecret={existingLUKSSecret}
              nbdeClevis={nbdeClevis}
            />
          </>
        )}

        {isTransferNetworkVisible && (
          <DescriptionListGroup>
            <DescriptionListTerm>
              {otherFormFieldLabels[OtherSettingsFormFieldId.TransferNetwork]}
            </DescriptionListTerm>
            <DescriptionListDescription data-testid="review-transfer-network">
              {transferNetwork?.name ?? t('Target provider default')}
            </DescriptionListDescription>
          </DescriptionListGroup>
        )}

        <DescriptionListGroup>
          <DescriptionListTerm>
            {otherFormFieldLabels[OtherSettingsFormFieldId.TargetPowerState]}
          </DescriptionListTerm>
          <DescriptionListDescription data-testid="review-target-power-state">
            {targetPowerState.label}
          </DescriptionListDescription>
        </DescriptionListGroup>

        <DescriptionListGroup>
          <DescriptionListTerm>
            {otherFormFieldLabels[OtherSettingsFormFieldId.InstanceTypes]}
          </DescriptionListTerm>
          <DescriptionListDescription data-testid="review-instance-types">
            {isEmpty(instanceTypeEntries)
              ? t('None')
              : instanceTypeEntries.map(([vmId, instanceType]) => (
                  <div key={vmId}>
                    {vms?.[vmId]?.name ?? vmId}: {instanceType}
                  </div>
                ))}
          </DescriptionListDescription>
        </DescriptionListGroup>
      </DescriptionList>
    </ExpandableReviewSection>
  );
};

export default OtherSettingsReviewSection;
