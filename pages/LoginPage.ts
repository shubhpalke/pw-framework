import { Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly path = '/account/login';

  get email(): Locator { return this.page.locator('#customer_email'); }
  get password(): Locator { return this.page.locator('#customer_password'); }
  get submit(): Locator { return this.page.getByRole('button', { name: /sign in/i }); }
  get errors(): Locator { return this.page.locator('.errors, .error, [class*="error"]').first(); }

  async login(email: string, password: string): Promise<void> {
    await this.step(`Login as ${email}`, async () => {
      await this.email.fill(email);
      await this.password.fill(password);
      await this.submit.click();
    });
  }
}
