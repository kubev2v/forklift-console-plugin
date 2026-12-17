import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, screen } from '@testing-library/react';

import {
  findAction,
  focusTriggerWithKeyboard,
  getButton,
  getTrigger,
  queryAction,
  runPastHideAnimation,
  setupProbe,
} from './useHoverPopoverFocus.fixtures';

describe('useHoverPopoverFocus', () => {
  // Use fake timers because otherwise PF will removes each closing popover only after a 300 ms wait,
  // which will add time overhead to the test.
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it('accessible by keyboard navigation', async () => {
    const user = setupProbe();

    await focusTriggerWithKeyboard(user);

    expect(getTrigger()).toHaveFocus();
    expect(await findAction()).toBeInTheDocument();
  });

  it('moves focus from the trigger to the action upon pressing Tab then keeps the popover open', async () => {
    const user = setupProbe();
    await focusTriggerWithKeyboard(user);
    await findAction();

    await user.tab();
    runPastHideAnimation();

    expect(getButton('Action')).toHaveFocus();
  });

  it('returns focus to the trigger upon pressing Shift+Tab from the action', async () => {
    const user = setupProbe();
    await focusTriggerWithKeyboard(user);
    await findAction();
    await user.tab();

    await user.tab({ shift: true });
    runPastHideAnimation();

    expect(getTrigger()).toHaveFocus();
    expect(queryAction()).toBeInTheDocument();
  });

  it('moves on to the next element upon pressing Tab from the action and closes', async () => {
    const user = setupProbe();
    await focusTriggerWithKeyboard(user);
    await findAction();
    await user.tab();

    await user.tab();
    runPastHideAnimation();

    expect(getButton('After')).toHaveFocus();
    expect(queryAction()).not.toBeInTheDocument();
  });

  it('closes when focus leaves the action for an element outside the popover', async () => {
    const user = setupProbe();
    await focusTriggerWithKeyboard(user);
    await findAction();
    await user.tab();

    act(() => {
      getButton('After').focus();
    });
    runPastHideAnimation();

    expect(queryAction()).not.toBeInTheDocument();
  });

  it('does not remain stuck on open when the popover has no action', async () => {
    const user = setupProbe('none');
    await focusTriggerWithKeyboard(user);
    await screen.findByText('No action');

    await user.tab();

    expect(getButton('After')).toHaveFocus();
  });

  describe('inside a modal', () => {
    it('renders the popover inside the modal, within its focus trap', async () => {
      const user = setupProbe('button', true);
      await focusTriggerWithKeyboard(user);

      expect(screen.getByRole('dialog', { name: 'Modal' })).toContainElement(await findAction());
    });

    it('moves focus from the trigger to the action upon pressing Tab', async () => {
      const user = setupProbe('button', true);
      await focusTriggerWithKeyboard(user);
      await findAction();

      await user.tab();

      expect(getButton('Action')).toHaveFocus();
    });

    it('returns focus to the trigger upon pressing Shift+Tab from the action', async () => {
      const user = setupProbe('button', true);
      await focusTriggerWithKeyboard(user);
      await findAction();
      await user.tab();

      await user.tab({ shift: true });

      expect(getTrigger()).toHaveFocus();
    });

    it('moves on to the next element upon pressing Tab from the action and closes', async () => {
      const user = setupProbe('button', true);
      await focusTriggerWithKeyboard(user);
      await findAction();
      await user.tab();

      await user.tab();
      runPastHideAnimation();

      expect(getButton('After')).toHaveFocus();
      expect(queryAction()).not.toBeInTheDocument();
    });
  });
});
