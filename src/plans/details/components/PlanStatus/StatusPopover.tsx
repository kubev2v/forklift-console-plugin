import type { FC } from 'react';
import { useNavigate } from 'react-router';
import PlanCutoverMigrationModal from 'src/plans/actions/components/CutoverModal/PlanCutoverMigrationModal';
import type { PlanModalProps } from 'src/plans/actions/components/types';

import { PlanModelRef, type V1beta1Plan } from '@forklift-ui/types';
import { useOverlay } from '@openshift-console/dynamic-plugin-sdk';
import {
  Button,
  ButtonVariant,
  Flex,
  Icon,
  List,
  ListItem,
  Popover,
  Stack,
  StackItem,
} from '@patternfly/react-core';
import { TimesIcon } from '@patternfly/react-icons';
import { PF_LABEL_STATUS } from '@utils/constants';
import { getName, getNamespace } from '@utils/crds/common/selectors';
import { getResourceUrl } from '@utils/getResourceUrl';
import { useHoverPopoverFocus } from '@utils/hooks/useHoverPopoverFocus';
import { useForkliftTranslation } from '@utils/i18n';

import { STATUS_POPOVER_VMS_COUNT_THRESHOLD } from './utils/constants';
import { migrationStatusIconMap } from './utils/statusIconMapper';
import { getPopoverMessageByStatus } from './utils/statusPopoverMessages';
import {
  type MigrationVirtualMachinesStatusCountObjectVM,
  MigrationVirtualMachineStatus,
} from './utils/types';

type StatusPopoverProps = {
  count: number;
  plan: V1beta1Plan;
  status: MigrationVirtualMachineStatus;
  vms: MigrationVirtualMachinesStatusCountObjectVM[];
};

const StatusPopover: FC<StatusPopoverProps> = ({ count, plan, status, vms }) => {
  const launchOverlay = useOverlay();
  const navigate = useNavigate();
  const { t } = useForkliftTranslation();

  const { actionProps, popoverProps, triggerProps } = useHoverPopoverFocus();

  const { actionLabel, body, header } = getPopoverMessageByStatus(status, count);

  const openScheduleCutoverModal = (): void => {
    launchOverlay<PlanModalProps>(PlanCutoverMigrationModal, { plan });
  };

  const navigateToVMsTab = (): void => {
    const url = `${getResourceUrl({ name: getName(plan), namespace: getNamespace(plan), reference: PlanModelRef })}/vms`;
    navigate(url)?.catch(() => undefined);
  };
  return (
    <Popover
      {...popoverProps}
      bodyContent={
        <Stack hasGutter>
          {body && <StackItem>{body}</StackItem>}
          <StackItem>
            <List>
              {vms.map(({ failedTaskName, name }, idx) => {
                if (idx >= STATUS_POPOVER_VMS_COUNT_THRESHOLD) {
                  return null;
                } // show only first items
                return (
                  <ListItem key={name}>
                    {name}
                    {failedTaskName && (
                      <ListItem
                        icon={
                          <Icon status={PF_LABEL_STATUS.DANGER}>
                            <TimesIcon />
                          </Icon>
                        }
                      >
                        {failedTaskName}
                      </ListItem>
                    )}
                  </ListItem>
                );
              })}
            </List>
          </StackItem>
          <StackItem>
            <Button
              {...actionProps}
              isInline
              onClick={() => {
                if (status === MigrationVirtualMachineStatus.Paused) {
                  openScheduleCutoverModal();
                  return;
                }

                navigateToVMsTab();
              }}
              variant={ButtonVariant.link}
            >
              {actionLabel}
            </Button>
          </StackItem>
        </Stack>
      }
      headerContent={header}
    >
      <span {...triggerProps} aria-label={t('Show migration performance details')} tabIndex={0}>
        <Flex flexWrap={{ default: 'nowrap' }} gap={{ default: 'gapXs' }}>
          {migrationStatusIconMap[status]}
          <Button isInline onClick={navigateToVMsTab} variant={ButtonVariant.link}>
            {count}
          </Button>
        </Flex>
      </span>
    </Popover>
  );
};

export default StatusPopover;
