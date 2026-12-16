import { type FC, useState } from 'react';
import { useFormContext } from 'react-hook-form';

import { ExpandableSection, Form } from '@patternfly/react-core';
import { useForkliftTranslation } from '@utils/i18n';
import { isDefaultNetworkTarget } from '@utils/mappings/constants';

import NetworkIPModeField from './NetworkIPModeField';
import { isNetworkIPModeEditableForTargetName } from './networkIPModeUtils';

import './NetworkIPModeRow.style.scss';

type NetworkIPModeRowProps = {
  index: number;
  isDisabled?: boolean;
  targetNetworkFieldId: string;
};

const NetworkIPModeRow: FC<NetworkIPModeRowProps> = ({
  index,
  isDisabled,
  targetNetworkFieldId,
}) => {
  const { t } = useForkliftTranslation();
  const { watch } = useFormContext();
  const target = watch(targetNetworkFieldId) as { id?: string; name?: string } | undefined;
  const show = isNetworkIPModeEditableForTargetName(target, isDefaultNetworkTarget);
  const [isExpanded, setIsExpanded] = useState(false);

  if (!show) {
    return null;
  }

  const fieldId = `networkMap.${index}.networkIPMode`;

  return (
    <div className="network-ip-mode" data-testid={`network-ip-mode-row-${index}`}>
      <ExpandableSection
        isExpanded={isExpanded}
        isIndented
        onToggle={(_e, expanded) => {
          setIsExpanded(expanded);
        }}
        toggleText={t('Network IP mode (optional)')}
      >
        <Form className="network-ip-mode__form">
          <NetworkIPModeField
            fieldId={fieldId}
            isDisabled={isDisabled}
            targetNetworkFieldId={targetNetworkFieldId}
          />
        </Form>
      </ExpandableSection>
    </div>
  );
};

export default NetworkIPModeRow;
