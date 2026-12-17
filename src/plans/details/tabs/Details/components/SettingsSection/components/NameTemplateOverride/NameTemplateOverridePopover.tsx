import { type FC, useCallback, useState } from 'react';

import {
  Alert,
  AlertVariant,
  Button,
  ButtonVariant,
  Label,
  List,
  ListItem,
  Popover,
  Stack,
  StackItem,
  Tooltip,
} from '@patternfly/react-core';
import { useHoverPopoverFocus } from '@utils/hooks/useHoverPopoverFocus';
import { useForkliftTranslation } from '@utils/i18n';

import type { NameTemplateOverridePopoverProps } from './types';

const NameTemplateOverridePopover: FC<NameTemplateOverridePopoverProps> = ({
  canApply,
  onApply,
  templateType,
  triggerLabel,
  vmNames,
}) => {
  const { t } = useForkliftTranslation();
  const [error, setError] = useState<string | null>(null);
  const [isApplying, setIsApplying] = useState(false);

  const { actionProps, popoverProps, triggerProps } = useHoverPopoverFocus();

  const handleApply = useCallback(async (): Promise<void> => {
    if (!canApply || isApplying) {
      return;
    }

    setIsApplying(true);
    setError(null);

    try {
      await onApply();
    } catch (err) {
      setError((err as Error)?.message ?? String(err));
    } finally {
      setIsApplying(false);
    }
  }, [canApply, isApplying, onApply]);

  const applyButton = (
    <Button
      {...actionProps}
      data-testid={`name-template-override-apply-${templateType}`}
      isDisabled={!canApply || isApplying}
      isInline
      isLoading={isApplying}
      onClick={() => {
        handleApply().catch(() => undefined);
      }}
      variant={ButtonVariant.link}
    >
      {t('Apply plan setting to all VMs')}
    </Button>
  );

  return (
    <Popover
      {...popoverProps}
      aria-label={t('Virtual machines with a custom name template')}
      bodyContent={
        <Stack hasGutter>
          <StackItem>{t('The following virtual machines override this plan setting:')}</StackItem>
          <StackItem>
            <List>
              {vmNames.map((name) => (
                <ListItem key={name}>{name}</ListItem>
              ))}
            </List>
          </StackItem>
          {error ? (
            <StackItem>
              <Alert isInline title={t('Error')} variant={AlertVariant.danger}>
                {t('{{errorMessage}}', { errorMessage: error })}
              </Alert>
            </StackItem>
          ) : null}
        </Stack>
      }
      data-testid={`name-template-override-popover-${templateType}`}
      footerContent={
        canApply || isApplying ? (
          applyButton
        ) : (
          <Tooltip
            content={t(
              'You cannot apply this setting because the plan is not editable or you do not have permission to edit it.',
            )}
          >
            <span>{applyButton}</span>
          </Tooltip>
        )
      }
      headerContent={t('Custom name templates')}
    >
      <Button
        {...triggerProps}
        aria-label={t('Virtual machines with a custom name template')}
        className="pf-v6-u-p-0"
        data-testid={`name-template-override-trigger-${templateType}`}
        isInline
        variant={ButtonVariant.plain}
      >
        <Label color="grey" isCompact>
          {triggerLabel}
        </Label>
      </Button>
    </Popover>
  );
};

export default NameTemplateOverridePopover;
