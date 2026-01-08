import { Page } from '@playwright/test';

export class LoginPage {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async navigate() {
    await this.page.goto('https://example.com/login');
  }

  async submitCredentials(username: string, password: string) {
    await this.page.fill('input[name="username"]', username);
    await this.page.fill('input[name="password"]', password);
    await this.page.click('button[type="submit"]');
  }

  async getErrorMessage(): Promise<string | null> {
    const errorElement = this.page.locator('.error-message');
    return await errorElement.textContent();
  }

  async isErrorDisplayed(): Promise<boolean> {
    return await this.page.locator('.error-message').isVisible();
  }

  async isDashboardVisible(): Promise<boolean> {
    return await this.page.locator('[data-testid="dashboard"]').isVisible();
  }
}
