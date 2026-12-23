import type { FC } from 'react';
import { useWatch } from 'react-hook-form';

import {
  DescriptionListDescription,
  DescriptionListGroup,
  DescriptionListTerm,
} from '@patternfly/react-core';
import { FEATURE_NAMES } from '@utils/constants';
import { isEmpty } from '@utils/helpers';
import { useFeatureFlags } from '@utils/hooks/useFeatureFlags';
import { useForkliftTranslation } from '@utils/i18n';

import { useCreatePlanFormContext } from '../../hooks/useCreatePlanFormContext';
import { otherFormFieldLabels, OtherSettingsFormFieldId } from '../other-settings/constants';

const OffloadPopulatorPriorityClassReviewItem: FC = () => {
  const { t } = useForkliftTranslation();
  const { isFeatureEnabled } = useFeatureFlags();
  const { control } = useCreatePlanFormContext();
  const fieldId = OtherSettingsFormFieldId.OffloadPopulatorPriorityClassName;
  const value = useWatch({ control, name: fieldId });

  if (!isFeatureEnabled(FEATURE_NAMES.COPY_OFFLOAD)) {
    return null;
  }

  return (
    <DescriptionListGroup>
      <DescriptionListTerm>{otherFormFieldLabels[fieldId]}</DescriptionListTerm>
      <DescriptionListDescription data-testid="review-offload-populator-priority-class">
        {isEmpty(value) ? t('Cluster default') : value}
      </DescriptionListDescription>
    </DescriptionListGroup>
  );
};

export default OffloadPopulatorPriorityClassReviewItem;
