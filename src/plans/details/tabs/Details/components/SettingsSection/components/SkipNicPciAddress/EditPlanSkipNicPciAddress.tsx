import { useState } from 'react';

import { HelpIconPopover } from '@components/common/HelpIconPopover/HelpIconPopover';
import ModalForm from '@components/ModalForm/ModalForm';
import type { OverlayComponent } from '@openshift-console/dynamic-plugin-sdk/lib/app/modal-support/OverlayProvider';
import { Checkbox } from '@patternfly/react-core';
import { getPlanSkipNicPciAddress } from '@utils/crds/plans/selectors';
import { useForkliftTranslation } from '@utils/i18n';

import { patchPlanSpec } from '../../utils/patchPlanSpec';
import type { EditPlanProps } from '../../utils/types';

const EditPlanSkipNicPciAddress: OverlayComponent<EditPlanProps> = ({ closeOverlay, resource }) => {
  const { t } = useForkliftTranslation();
  const currentValue = getPlanSkipNicPciAddress(resource);
  const [value, setValue] = useState<boolean>(Boolean(currentValue));

  return (
    <ModalForm
      closeOverlay={closeOverlay}
      description={t('Use for legacy guest operating systems that fail to boot after migration.')}
      headerHelp={
        <HelpIconPopover header={t('Skip NIC PCI address')}>
          {t(
            'By default, the PCI address of each source NIC is copied to the target VM. Enable to let OpenShift Virtualization assign PCI addresses. This is required when NICs use virtio transitional mode for legacy guests such as Windows Server 2003, where the source PCI address can conflict with the target PCI topology and prevent the VM from booting.',
          )}
        </HelpIconPopover>
      }
      onConfirm={async () =>
        patchPlanSpec({
          currentValue,
          newValue: value,
          path: '/spec/skipNicPciAddress',
          plan: resource,
        })
      }
      title={t('Edit NIC PCI address')}
    >
      <Checkbox
        data-testid="skip-nic-pci-address-checkbox"
        id="skip-nic-pci-address-checkbox"
        isChecked={value}
        label={t('Skip NIC PCI address')}
        onChange={(_, checked) => {
          setValue(checked);
        }}
      />
    </ModalForm>
  );
};

export default EditPlanSkipNicPciAddress;
