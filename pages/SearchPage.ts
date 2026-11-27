import { Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class SearchPage extends BasePage {
  readonly path = '/search';

  async search(term: string): Promise<void> {
    await this.step(`Search for "${term}"`, () =>
      this.page.goto(`${this.path}?q=${encodeURIComponent(term)}`));
  }

  get results(): Locator {
    return this.page.locator('a[href*="/products/"]');
  }
}
