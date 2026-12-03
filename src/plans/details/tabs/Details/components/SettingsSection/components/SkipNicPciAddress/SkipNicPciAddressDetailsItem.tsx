import type { FC } from 'react';
import { DetailsItem } from 'src/components/DetailItems/DetailItem';
import { isPlanEditable } from 'src/plans/details/components/PlanStatus/utils/planStatusPermissions';
import { useForkliftTranslation } from 'src/utils/i18n';

import { useOverlay } from '@openshift-console/dynamic-plugin-sdk';
import { Label } from '@patternfly/react-core';
import { getPlanSkipNicPciAddress } from '@utils/crds/plans/selectors';

import type { EditableDetailsItemProps } from '../../../utils/types';
import type { EditPlanProps } from '../../utils/types';

import EditPlanSkipNicPciAddress from './EditPlanSkipNicPciAddress';

const SkipNicPciAddressDetailsItem: FC<EditableDetailsItemProps> = ({
  canPatch,
  plan,
  shouldRender,
}) => {
  const { t } = useForkliftTranslation();
  const launchOverlay = useOverlay();

  if (!shouldRender) {
    return null;
  }

  const skipNicPciAddress = getPlanSkipNicPciAddress(plan);

  return (
    <DetailsItem
      canEdit={canPatch && isPlanEditable(plan)}
      content={
        <Label color="grey" isCompact>
          {skipNicPciAddress ? t('Skip NIC PCI address') : t('Copy NIC PCI address from source')}
        </Label>
      }
      crumbs={['spec', 'skipNicPciAddress']}
      helpContent={t(
        'Do not copy the source NIC PCI addresses to the target VMs. OpenShift Virtualization assigns PCI addresses.',
      )}
      onEdit={() => {
        launchOverlay<EditPlanProps>(EditPlanSkipNicPciAddress, { resource: plan });
      }}
      testId="skip-nic-pci-address-detail-item"
      title={t('Skip NIC PCI address')}
    />
  );
};

export default SkipNicPciAddressDetailsItem;
