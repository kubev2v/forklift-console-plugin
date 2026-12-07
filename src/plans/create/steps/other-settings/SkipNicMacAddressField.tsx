import type { FC } from 'react';
import { Controller } from 'react-hook-form';

import { HelpIconPopover } from '@components/common/HelpIconPopover/HelpIconPopover';
import { Checkbox, FormGroup, FormHelperText, Stack } from '@patternfly/react-core';
import { useForkliftTranslation } from '@utils/i18n';

import { useCreatePlanFormContext } from '../../hooks/useCreatePlanFormContext';

import { otherFormFieldLabels, OtherSettingsFormFieldId } from './constants';

const SkipNicMacAddressField: FC = () => {
  const { t } = useForkliftTranslation();
  const { control } = useCreatePlanFormContext();
  const label = otherFormFieldLabels[OtherSettingsFormFieldId.SkipNicMacAddress];

  return (
    <FormGroup
      className="checkbox-form-group"
      fieldId={OtherSettingsFormFieldId.SkipNicMacAddress}
      label={label}
      labelHelp={
        <HelpIconPopover header={label}>
          {t(
            'By default, the MAC address of each source NIC is copied to the target VM. Enable to let OpenShift Virtualization assign new MAC addresses, for example to avoid conflicts with VMs that are still running on the source network.',
          )}
        </HelpIconPopover>
      }
    >
      <Stack hasGutter>
        <FormHelperText>
          {t('Use when the target VMs must not reuse the source MAC addresses.')}
        </FormHelperText>

        <Controller
          control={control}
          defaultValue={false}
          name={OtherSettingsFormFieldId.SkipNicMacAddress}
          render={({ field }) => (
            <Checkbox
              id={OtherSettingsFormFieldId.SkipNicMacAddress}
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

export default SkipNicMacAddressField;
