import type { FC } from 'react';
import { Controller } from 'react-hook-form';

import { HelpIconPopover } from '@components/common/HelpIconPopover/HelpIconPopover';
import { Checkbox, FormGroup, FormHelperText, Stack } from '@patternfly/react-core';
import { useForkliftTranslation } from '@utils/i18n';

import { useCreatePlanFormContext } from '../../hooks/useCreatePlanFormContext';

import { otherFormFieldLabels, OtherSettingsFormFieldId } from './constants';

const SkipNicPciAddressField: FC = () => {
  const { t } = useForkliftTranslation();
  const { control } = useCreatePlanFormContext();
  const label = otherFormFieldLabels[OtherSettingsFormFieldId.SkipNicPciAddress];

  return (
    <FormGroup
      className="checkbox-form-group"
      fieldId={OtherSettingsFormFieldId.SkipNicPciAddress}
      label={label}
      labelHelp={
        <HelpIconPopover header={label}>
          {t(
            'By default, the PCI address of each source NIC is copied to the target VM. Enable to let OpenShift Virtualization assign PCI addresses. This is required when NICs use virtio transitional mode for legacy guests such as Windows Server 2003, where the source PCI address can conflict with the target PCI topology and prevent the VM from booting.',
          )}
        </HelpIconPopover>
      }
    >
      <Stack hasGutter>
        <FormHelperText>
          {t('Use for legacy guest operating systems that fail to boot after migration.')}
        </FormHelperText>

        <Controller
          control={control}
          defaultValue={false}
          name={OtherSettingsFormFieldId.SkipNicPciAddress}
          render={({ field }) => (
            <Checkbox
              id={OtherSettingsFormFieldId.SkipNicPciAddress}
              isChecked={field.value}
              label={label}
              onChange={field.onChange}
            />
          )}
        />
      </Stack>
    </FormGroup>
  );
};

export default SkipNicPciAddressField;
