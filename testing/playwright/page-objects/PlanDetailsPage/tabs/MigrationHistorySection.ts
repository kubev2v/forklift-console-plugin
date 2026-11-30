import { expect, type Locator, type Page } from '@playwright/test';

export class MigrationHistorySection {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  cell(migrationUid: string, columnIndex: number): Locator {
    return this.row(migrationUid).locator('td').nth(columnIndex);
  }

  async expand(migrationUid: string): Promise<void> {
    await this.row(migrationUid).getByRole('button').first().click();
    await expect(this.vmBreakdown).toBeVisible();
  }

  async expandSection(): Promise<void> {
    await this.page.getByRole('button', { name: 'Migration history' }).click();
    await expect(
      this.table.or(this.page.getByText('The plan has not been executed for migration.')),
    ).toBeVisible();
  }

  row(migrationUid: string): Locator {
    return this.page.getByTestId(`migration-history-row-${migrationUid}`);
  }

  get table(): Locator {
    return this.page.getByTestId('plan-migration-history');
  }

  get vmBreakdown(): Locator {
    return this.page.getByTestId('migration-history-vm-breakdown');
  }

  vmRow(vmName: string): Locator {
    return this.vmBreakdown
      .getByRole('row')
      .filter({ has: this.page.getByRole('cell', { exact: true, name: vmName }) });
  }
}
