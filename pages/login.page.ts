import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export class LoginPage extends BasePage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly userMenu: Locator;
  readonly signOutLink: Locator;
  readonly lockedMessage: Locator;
  readonly accountHeading: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.getByTestId('email');
    this.passwordInput = page.getByTestId('password');
    this.submitButton = page.getByTestId('login-submit');
    // Hosted UI renders the authenticated menu as a named button, not nav-user-menu.
    this.userMenu = page
      .getByRole('menubar', { name: /main menu/i })
      .getByRole('button')
      .filter({ hasNotText: /categories/i });
    this.signOutLink = page
      .getByTestId('nav-sign-out')
      .or(page.getByRole('link', { name: /sign out/i }));
    this.lockedMessage = page.getByText(/account locked/i);
    this.accountHeading = page.getByRole('heading', { name: /my account/i });
  }

  async open(): Promise<void> {
    await super.open('/auth/login');
  }

  async submit(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  async expectAuthenticated(): Promise<void> {
    await expect(this.lockedMessage).toHaveCount(0);
    await expect(this.page).toHaveURL(/\/account/, { timeout: 15_000 });
    await expect(this.accountHeading).toBeVisible({ timeout: 15_000 });
    await expect(this.userMenu.first()).toBeVisible({ timeout: 15_000 });
  }

  async openUserMenu(): Promise<void> {
    await this.userMenu.first().click();
  }
}
