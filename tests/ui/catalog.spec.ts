import { test, expect } from '../../fixtures';

test.describe('Catalog & search', () => {
  test('home page lists the featured products', async ({ home }) => {
    await home.open();
    await expect(home.productLinks.first()).toBeVisible();
    await expect(home.productByName('Grey jacket')).toBeVisible();
    await expect(home.productByName('Noir jacket')).toBeVisible();
    await expect(home.productByName('Striped top')).toBeVisible();
  });

  test('product page shows title and price', async ({ home, product, page }) => {
    await home.open();
    await home.openProduct('Grey jacket');
    await expect(page).toHaveURL(/grey-jacket/);
    await expect(product.title).toContainText(/grey jacket/i);
    await expect(product.price).toContainText('55.00');
  });

  test('search returns matching product', async ({ search }) => {
    await search.search('jacket');
    await expect(search.results.first()).toBeVisible();
  });

  test('search with no match shows no products', async ({ search }) => {
    await search.search('zzzxxyyqq');
    await expect(search.results).toHaveCount(0);
  });
});
