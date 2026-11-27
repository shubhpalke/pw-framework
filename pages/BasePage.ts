import { Page, Locator, test } from '@playwright/test';

export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  abstract readonly path: string;

  /** Wraps an action in a named step so it shows up in the report. */
  protected step<T>(name: string, body: () => Promise<T>): Promise<T> {
    return test.step(name, body);
  }

  async open(): Promise<void> {
    await this.step(`Open page: ${this.path}`, () => this.page.goto(this.path));
  }

  get cartLink(): Locator {
    return this.page.getByRole('link', { name: /my cart/i }).first();
  }
}
