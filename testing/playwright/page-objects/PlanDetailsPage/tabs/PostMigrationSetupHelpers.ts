import { expect, type Locator, type Page } from '@playwright/test';

/** Assertions for the "Post-migration setup" (`WaitForGuestReboots`) VM state. */
export class PostMigrationSetupHelpers {
  // Nested pipeline table inside the expanded VM row; the only grid with a "Description"
  // column. Needed because the row's "Pipeline status" cell also reads "Post-migration setup".
  private readonly pipelineTable: Locator;
  // Scopes assertions to the VM grid, matching ConcernsHelpers, so page-wide
  // filter chips/options can't be mistaken for the pipeline step or VM row.
  private readonly vmTable: Locator;

  constructor(page: Page) {
    this.vmTable = page.getByRole('grid', { name: 'Virtual machines' });
    this.pipelineTable = this.vmTable
      .getByRole('grid')
      .filter({ has: page.getByRole('columnheader', { exact: true, name: 'Description' }) });
  }

  /** Expanded VM details row while `WaitForGuestReboots` runs: step name + warning alert. */
  async verifyDetailsVisible(): Promise<void> {
    await expect(
      this.pipelineTable.getByText('Post-migration setup', { exact: true }),
    ).toBeVisible();
    await expect(this.vmTable.getByText('Do not access this VM')).toBeVisible();
    await expect(
      this.vmTable.getByText(/installing drivers and completing post-migration setup/iu),
    ).toBeVisible();
  }

  /** Asserts the VM name renders as plain text in the table, not a navigable link. */
  async verifyVMNameIsNotLink(vmName: string): Promise<void> {
    await expect(this.vmTable.getByRole('link', { exact: true, name: vmName })).toHaveCount(0);
    await expect(this.vmTable.getByText(vmName, { exact: true })).toBeVisible();
  }
}
