import {
  type FocusEventHandler,
  type KeyboardEventHandler,
  type RefObject,
  useRef,
  useState,
} from 'react';

import type { PopoverProps } from '@patternfly/react-core';

const ACTION_SELECTOR = 'a, button';
const DISABLED_SELECTOR = ':disabled, [aria-disabled="true"]';
const MODAL_SELECTOR = '[aria-modal="true"]';

type UseHoverPopoverFocus = () => {
  actionProps: {
    onBlur: FocusEventHandler;
    onKeyDown: KeyboardEventHandler;
    ref: RefObject<HTMLElement>;
  };
  popoverProps: Pick<
    PopoverProps,
    'appendTo' | 'isVisible' | 'shouldClose' | 'shouldOpen' | 'triggerAction' | 'withFocusTrap'
  >;
  triggerProps: {
    onKeyDown: KeyboardEventHandler;
    ref: RefObject<HTMLElement>;
  };
};

export const useHoverPopoverFocus: UseHoverPopoverFocus = () => {
  const [isVisible, setIsVisible] = useState(false);
  const actionRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLElement>(null);

  const getAction = (): HTMLElement | null => {
    const element = actionRef.current;
    if (!element || element.matches(ACTION_SELECTOR)) {
      return element;
    }
    return element.querySelector<HTMLElement>(ACTION_SELECTOR);
  };

  const isInsideAction = (node: EventTarget | null): boolean =>
    node instanceof Node && Boolean(actionRef.current?.contains(node));

  // Inside a modal the popover sits right after the trigger
  // so the browser's own Tab order already moves into it and out of it
  const isInModal = (): boolean => Boolean(triggerRef.current?.closest(MODAL_SELECTOR));

  return {
    actionProps: {
      onBlur: (event): void => {
        if (event.relatedTarget !== triggerRef.current) {
          setIsVisible(false);
        }
      },
      // Shift+Tab: stop on the trigger. Tab: focus the trigger and let the browser continue from it.
      onKeyDown: (event): void => {
        if (event.key !== 'Tab' || isInModal()) {
          return;
        }
        if (event.shiftKey) {
          event.preventDefault();
        }
        triggerRef.current?.focus();
      },
      ref: actionRef,
    },
    popoverProps: {
      // When inside a modal - stay within its focus trap by appending the popover right after the trigger
      appendTo: (): HTMLElement => {
        const parent = triggerRef.current?.parentElement;
        return parent && isInModal() ? parent : document.body;
      },
      isVisible,
      shouldClose: (event): void => {
        // Focus moved from the trigger into the action
        if ('relatedTarget' in event && isInsideAction(event.relatedTarget)) {
          return;
        }
        if (event.type === 'mouseleave' && isInsideAction(document.activeElement)) {
          return;
        }
        if ('key' in event && event.key === 'Escape') {
          triggerRef.current?.focus();
        }
        setIsVisible(false);
      },
      shouldOpen: (): void => {
        setIsVisible(true);
      },
      triggerAction: 'hover',
      withFocusTrap: false,
    },
    triggerProps: {
      onKeyDown: (event): void => {
        const action = getAction();
        if (
          event.key === 'Tab' &&
          !event.shiftKey &&
          isVisible &&
          action &&
          !action.matches(DISABLED_SELECTOR)
        ) {
          event.preventDefault();
          action.focus();
        }
      },
      ref: triggerRef,
    },
  };
};
