import { test, expect } from '../../fixtures';

test.describe('Cart', () => {
  test('empty cart shows empty message', async ({ cart }) => {
    await cart.open();
    await expect(cart.emptyMessage).toBeVisible();
  });

  test('add product to cart', async ({ home, product, cart, page }) => {
    await home.open();
    await home.openProduct('Noir jacket');
    await product.addToCart();
    await cart.open();
    await expect(cart.rowByName('Noir jacket')).toBeVisible();
    await expect(page).toHaveURL(/\/cart/);
  });
});
