import { useState } from 'react';

import { HelpIconPopover } from '@components/common/HelpIconPopover/HelpIconPopover';
import ModalForm from '@components/ModalForm/ModalForm';
import type { OverlayComponent } from '@openshift-console/dynamic-plugin-sdk/lib/app/modal-support/OverlayProvider';
import { Checkbox } from '@patternfly/react-core';
import { getPlanSkipNicMacAddress } from '@utils/crds/plans/selectors';
import { useForkliftTranslation } from '@utils/i18n';

import { patchPlanSpec } from '../../utils/patchPlanSpec';
import type { EditPlanProps } from '../../utils/types';

const EditPlanSkipNicMacAddress: OverlayComponent<EditPlanProps> = ({ closeOverlay, resource }) => {
  const { t } = useForkliftTranslation();
  const currentValue = getPlanSkipNicMacAddress(resource);
  const [value, setValue] = useState<boolean>(Boolean(currentValue));

  return (
    <ModalForm
      closeOverlay={closeOverlay}
      description={t('Use when the target VMs must not reuse the source MAC addresses.')}
      headerHelp={
        <HelpIconPopover header={t('Skip NIC MAC address')}>
          {t(
            'By default, the MAC address of each source NIC is copied to the target VM. Enable to let OpenShift Virtualization assign new MAC addresses, for example to avoid conflicts with VMs that are still running on the source network. Guest settings tied to the MAC address, such as DHCP reservations, might need to be updated.',
          )}
        </HelpIconPopover>
      }
      onConfirm={async () =>
        patchPlanSpec({
          currentValue,
          newValue: value,
          path: '/spec/skipNicMacAddress',
          plan: resource,
        })
      }
      title={t('Edit NIC MAC address')}
    >
      <Checkbox
        data-testid="skip-nic-mac-address-checkbox"
        id="skip-nic-mac-address-checkbox"
        isChecked={value}
        label={t('Skip NIC MAC address')}
        onChange={(_, checked) => {
          setValue(checked);
        }}
      />
    </ModalForm>
  );
};

export default EditPlanSkipNicMacAddress;
