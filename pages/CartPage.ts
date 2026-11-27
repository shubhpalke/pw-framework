import { Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  readonly path = '/cart';

  get emptyMessage(): Locator {
    return this.page.getByText(/your cart is (currently )?empty/i);
  }

  get rows(): Locator {
    return this.page.locator('form[action="/cart"] tbody tr, .cart-item, tr.cart__row');
  }

  rowByName(name: string): Locator {
    return this.rows.filter({ hasText: name });
  }

  get checkoutButton(): Locator {
    return this.page.getByRole('button', { name: /check ?out/i });
  }
}
