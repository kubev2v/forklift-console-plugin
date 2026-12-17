import type { FC } from 'react';

import { ExternalLink } from '@components/common/ExternalLink/ExternalLink';
import { Button, ButtonVariant, Label, Popover } from '@patternfly/react-core';
import { InfoCircleIcon } from '@patternfly/react-icons';
import { useHoverPopoverFocus } from '@utils/hooks/useHoverPopoverFocus';
import { useForkliftTranslation } from '@utils/i18n';

const TechPreviewLabel: FC = () => {
  const { t } = useForkliftTranslation();
  const { actionProps, popoverProps, triggerProps } = useHoverPopoverFocus();

  return (
    <Popover
      {...popoverProps}
      bodyContent={t(
        'Technology Preview features are not supported with Red Hat production service level agreements (SLAs) and might not be functionally complete. Red Hat does not recommend using them in production.',
      )}
      footerContent={
        <span {...actionProps}>
          <ExternalLink href="https://access.redhat.com/articles/6966848" isInline>
            {t('Learn more')}
          </ExternalLink>
        </span>
      }
    >
      <Button {...triggerProps} className="pf-v6-u-p-0" isInline variant={ButtonVariant.plain}>
        <Label color="purple" icon={<InfoCircleIcon />} isCompact>
          {t('Technology Preview')}
        </Label>
      </Button>
    </Popover>
  );
};

export default TechPreviewLabel;
