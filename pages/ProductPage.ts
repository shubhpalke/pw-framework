import { Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductPage extends BasePage {
  readonly path = '/collections/all';

  get title(): Locator {
    return this.page.getByRole('heading', { level: 1 });
  }

  get price(): Locator {
    return this.page.locator('#price-field, .price, [itemprop="price"]').first();
  }

  get addToCartButton(): Locator {
    return this.page.getByRole('button', { name: /add to cart/i });
  }

  async addToCart(): Promise<void> {
    await this.step('Click "Add to Cart"', () => this.addToCartButton.click());
  }
}
