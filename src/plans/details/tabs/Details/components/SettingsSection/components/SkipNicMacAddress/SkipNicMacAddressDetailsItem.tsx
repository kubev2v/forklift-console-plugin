import type { FC } from 'react';
import { DetailsItem } from 'src/components/DetailItems/DetailItem';
import { isPlanEditable } from 'src/plans/details/components/PlanStatus/utils/planStatusPermissions';
import { useForkliftTranslation } from 'src/utils/i18n';

import { useOverlay } from '@openshift-console/dynamic-plugin-sdk';
import { Label } from '@patternfly/react-core';
import { getPlanSkipNicMacAddress } from '@utils/crds/plans/selectors';

import type { EditableDetailsItemProps } from '../../../utils/types';
import type { EditPlanProps } from '../../utils/types';

import EditPlanSkipNicMacAddress from './EditPlanSkipNicMacAddress';

const SkipNicMacAddressDetailsItem: FC<EditableDetailsItemProps> = ({
  canPatch,
  plan,
  shouldRender,
}) => {
  const { t } = useForkliftTranslation();
  const launchOverlay = useOverlay();

  if (!shouldRender) {
    return null;
  }

  const skipNicMacAddress = getPlanSkipNicMacAddress(plan);

  return (
    <DetailsItem
      canEdit={canPatch && isPlanEditable(plan)}
      content={
        <Label color="grey" isCompact>
          {skipNicMacAddress ? t('Skip NIC MAC address') : t('Copy NIC MAC address from source')}
        </Label>
      }
      crumbs={['spec', 'skipNicMacAddress']}
      helpContent={t(
        'Do not copy the source NIC MAC addresses to the target VMs. OpenShift Virtualization assigns new MAC addresses.',
      )}
      onEdit={() => {
        launchOverlay<EditPlanProps>(EditPlanSkipNicMacAddress, { resource: plan });
      }}
      testId="skip-nic-mac-address-detail-item"
      title={t('Skip NIC MAC address')}
    />
  );
};

export default SkipNicMacAddressDetailsItem;
