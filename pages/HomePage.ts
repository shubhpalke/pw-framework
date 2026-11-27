import { Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  readonly path = '/';

  get productLinks(): Locator {
    return this.page.locator('a[href*="/products/"]');
  }

  productByName(name: string): Locator {
    return this.page.locator('a[href*="/products/"]', { hasText: name }).first();
  }

  async openProduct(name: string): Promise<void> {
    await this.step(`Click product "${name}"`, () => this.productByName(name).click());
  }
}
