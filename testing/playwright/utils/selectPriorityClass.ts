import { expect, type Page } from '@playwright/test';

/**
 * Shared helper for the vSphere XCOPY PriorityClass PF Select.
 * Single source for the "prefer high-priority else first real class" logic
 * used in both the wizard Other settings step and the plan Settings modal.
 * Avoids Sonar duplication between AdditionalSettingsSteps and SettingsTab.
 */
export const selectPriorityClassPreferHigh = async (
  page: Page,
  toggleTestId = 'offload-populator-priority-class-select',
): Promise<string> => {
  const toggle = page.getByTestId(toggleTestId);
  await toggle.click();
  await expect(page.getByRole('listbox')).toBeVisible();
  const hasHighPriority = await page
    .getByRole('option', { exact: true, name: 'high-priority' })
    .count();
  if (hasHighPriority > 0) {
    await page.getByRole('option', { exact: true, name: 'high-priority' }).click();
    await expect(page.getByRole('listbox')).not.toBeVisible();
    return 'high-priority';
  }
  const opt = page.getByRole('option').nth(1);
  const name = (await opt.innerText()).split('\n')[0]?.trim() ?? '';
  await opt.click();
  await expect(page.getByRole('listbox')).not.toBeVisible();
  return name;
};

export const selectPriorityClassByName = async (
  page: Page,
  value: string,
  toggleTestId = 'offload-populator-priority-class-select',
): Promise<void> => {
  const toggle = page.getByTestId(toggleTestId);
  await expect(toggle).toBeEnabled();
  await toggle.click();
  const listbox = page.getByRole('listbox');
  await expect(listbox).toBeVisible();
  await page.getByRole('option', { exact: true, name: value }).click();
  await expect(listbox).not.toBeVisible();
};
