import { test, expect } from '../../fixtures';

test.describe('Login', () => {
  test('login form is displayed', async ({ login }) => {
    await login.open();
    await expect(login.email).toBeVisible();
    await expect(login.password).toBeVisible();
    await expect(login.submit).toBeVisible();
  });

  test('invalid credentials are rejected', async ({ login, page }) => {
    await login.open();
    await login.login('nobody@example.com', 'wrong-password');
    // Shopify stays on /account/login (or a challenge page) and never reaches /account
    await expect(page).not.toHaveURL(/\/account$/);
  });
});
