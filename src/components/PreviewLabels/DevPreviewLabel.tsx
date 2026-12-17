import type { FC } from 'react';

import { ExternalLink } from '@components/common/ExternalLink/ExternalLink';
import { Button, ButtonVariant, Label, Popover } from '@patternfly/react-core';
import { InfoCircleIcon } from '@patternfly/react-icons';
import { useHoverPopoverFocus } from '@utils/hooks/useHoverPopoverFocus';
import { useForkliftTranslation } from '@utils/i18n';

const DevPreviewLabel: FC = () => {
  const { t } = useForkliftTranslation();
  const { actionProps, popoverProps, triggerProps } = useHoverPopoverFocus();

  return (
    <Popover
      {...popoverProps}
      bodyContent={t(
        'Developer Preview features provide early access to upcoming product innovations, enabling you to test functionality and provide feedback. Developer Preview features are not supported by Red Hat in any way and are not functionally complete or production-ready.',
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
        <Label color="teal" icon={<InfoCircleIcon />} isCompact>
          {t('Developer Preview')}
        </Label>
      </Button>
    </Popover>
  );
};

export default DevPreviewLabel;
