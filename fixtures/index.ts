import { test as base } from '@playwright/test';
import { HomePage, ProductPage, CartPage, LoginPage, SearchPage } from '../pages';

type Pages = {
  home: HomePage;
  product: ProductPage;
  cart: CartPage;
  login: LoginPage;
  search: SearchPage;
};

export const test = base.extend<Pages>({
  home: async ({ page }, use) => use(new HomePage(page)),
  product: async ({ page }, use) => use(new ProductPage(page)),
  cart: async ({ page }, use) => use(new CartPage(page)),
  login: async ({ page }, use) => use(new LoginPage(page)),
  search: async ({ page }, use) => use(new SearchPage(page)),
});

export { expect } from '@playwright/test';
