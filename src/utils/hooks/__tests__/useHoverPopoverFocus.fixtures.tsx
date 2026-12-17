import type { FC, ReactNode } from 'react';

import { ExternalLink } from '@components/common/ExternalLink/ExternalLink';
import { jest } from '@jest/globals';
import { Button, Modal, ModalVariant, Popover } from '@patternfly/react-core';
import { act, render, screen } from '@testing-library/react';
import { type UserEvent, userEvent } from '@testing-library/user-event';

import { useHoverPopoverFocus } from '../useHoverPopoverFocus';

type ProbeAction = 'button' | 'disabled' | 'link' | 'none';

type HoverPopoverProbeProps = {
  action: ProbeAction;
};

const HoverPopoverProbe: FC<HoverPopoverProbeProps> = ({ action }) => {
  const { actionProps, popoverProps, triggerProps } = useHoverPopoverFocus();

  const actions: Record<ProbeAction, ReactNode> = {
    button: <Button {...actionProps}>Action</Button>,
    disabled: (
      <Button {...actionProps} isDisabled>
        Action
      </Button>
    ),
    link: (
      <span {...actionProps}>
        <ExternalLink href="https://example.com" isInline>
          Action
        </ExternalLink>
      </span>
    ),
    none: 'No action',
  };

  return (
    <Popover {...popoverProps} bodyContent={actions[action]} headerContent="Header">
      <span {...triggerProps} tabIndex={0}>
        Trigger
      </span>
    </Popover>
  );
};

// Add probe elements before and after the popover to give Tab somewhere to come from and go to.
export const setupProbe = (action: ProbeAction = 'button', inModal = false): UserEvent => {
  const user = userEvent.setup({
    advanceTimers: (delay) => {
      jest.advanceTimersByTime(delay);
    },
  });
  const content = (
    <>
      <button type="button">Before</button>
      <HoverPopoverProbe action={action} />
      <button type="button">After</button>
    </>
  );
  render(
    inModal ? (
      <Modal aria-label="Modal" isOpen variant={ModalVariant.small}>
        {content}
      </Modal>
    ) : (
      content
    ),
  );
  return user;
};

export const getButton = (name: string): HTMLElement => screen.getByRole('button', { name });

export const getTrigger = (): HTMLElement => screen.getByText('Trigger');

export const queryAction = (): HTMLElement | null =>
  screen.queryByRole('button', { name: 'Action' });

export const findAction = async (): Promise<HTMLElement> =>
  screen.findByRole('button', { name: 'Action' });

export const focusTriggerWithKeyboard = async (user: UserEvent): Promise<void> => {
  await user.click(getButton('Before'));
  await user.tab();
};

export const runPastHideAnimation = (): void => {
  act(() => {
    jest.advanceTimersByTime(500);
  });
};
