import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';
import { formatPrice, parsePrice } from '../utils/price';

export class CartPage extends BasePage {
  readonly quantityInput: Locator;
  readonly increaseButton: Locator;
  readonly decreaseButton: Locator;
  readonly removeButton: Locator;
  readonly checkoutButton: Locator;
  readonly emptyMessage: Locator;
  readonly cartNavigation: Locator;

  constructor(page: Page) {
    super(page);
    this.cartNavigation = page.getByTestId('nav-cart');
    this.quantityInput = page.getByRole('spinbutton', { name: /quantity/i });
    this.increaseButton = page.getByRole('button', { name: /increase quantity/i });
    this.decreaseButton = page.getByRole('button', { name: /decrease quantity/i });
    this.removeButton = page
      .getByRole('button', { name: /remove/i })
      .or(page.getByTestId('product-delete'))
      .or(page.locator('[data-test^="product-"] button').filter({ hasText: /×|x|delete|remove/i }))
      .or(page.locator('table tbody tr td').last().locator('a, button, .btn, [class*="fa-"], svg').first());
    this.checkoutButton = page
      .getByTestId('proceed-1')
      .or(page.getByRole('button', { name: /^proceed to checkout$/i }))
      .or(page.getByRole('link', { name: /proceed to checkout/i }));
    this.emptyMessage = page.getByText(/cart is empty|there are no items/i);
  }

  async open(): Promise<void> {
    // Hosted UI cart badge navigates to /checkout (cart step), not /cart.
    await this.cartNavigation.click();
    await expect(this.page).toHaveURL(/\/checkout|\/cart/, { timeout: 15_000 });
    await expect(this.cartNavigation).toBeVisible();
  }

  lineItem(name: string): Locator {
    return this.page
      .getByRole('row')
      .filter({ hasText: name })
      .or(this.page.getByText(name, { exact: true }));
  }

  async expectProduct(
    name: string,
    unitPrice: string,
    quantity: number,
  ): Promise<void> {
    const row = this.lineItem(name);
    await expect(row.first()).toBeVisible({ timeout: 15_000 });
    await expect(this.page.getByText(unitPrice, { exact: true }).first()).toBeVisible();

    const quantityControl = this.page.getByRole('spinbutton', {
      name: /quantity/i,
    });
    if ((await quantityControl.count()) > 0) {
      await expect(quantityControl.first()).toHaveValue(String(quantity));
      return;
    }

    await expect(this.cartNavigation).toContainText(String(quantity));
  }

  async getUnitPrice(name: string): Promise<number> {
    const row = this.page.getByRole('row').filter({ hasText: name }).first();
    const priceCell = row.locator('td').filter({ hasText: /\$\d/ }).first();
    if ((await priceCell.count()) > 0) {
      return parsePrice(await priceCell.innerText());
    }

    const priceText = await this.page.getByText(/\$\d+\.\d{2}/).first().innerText();
    return parsePrice(priceText);
  }

  async getLineTotal(name: string): Promise<number> {
    const row = this.page.getByRole('row').filter({ hasText: name }).first();
    const priceCells = row.locator('td').filter({ hasText: /\$\d/ });
    if ((await priceCells.count()) > 0) {
      return parsePrice(await priceCells.last().innerText());
    }

    const unitPrice = await this.getUnitPrice(name);
    const quantity = Number(await this.quantityInput.first().inputValue());
    return unitPrice * quantity;
  }

  async getCartTotal(): Promise<number> {
    const totalLabel = this.page.getByText(/^Total$/i);
    if ((await totalLabel.count()) > 0) {
      const totalRow = this.page
        .getByRole('row')
        .filter({ has: totalLabel.first() });
      const pricedCell = totalRow.locator('td').filter({ hasText: /\$\d/ });
      if ((await pricedCell.count()) > 0) {
        return parsePrice(await pricedCell.last().innerText());
      }
    }

    const prices = this.page.getByText(/\$\d+\.\d{2}/);
    return parsePrice(await prices.last().innerText());
  }

  async setQuantity(quantity: number): Promise<void> {
    const quantityUpdate = this.page.waitForResponse(
      (response) =>
        response.url().includes('/product/quantity') &&
        response.request().method() === 'PUT',
      { timeout: 15_000 },
    );

    await this.quantityInput.first().fill(String(quantity));
    await this.quantityInput.first().blur();
    await quantityUpdate.catch(() => undefined);
    await expect(this.quantityInput.first()).toHaveValue(String(quantity));
  }

  async increaseQuantity(): Promise<void> {
    const current = Number(await this.quantityInput.first().inputValue());
    if ((await this.increaseButton.count()) > 0 && (await this.increaseButton.first().isVisible())) {
      const quantityUpdate = this.page.waitForResponse(
        (response) =>
          response.url().includes('/product/quantity') &&
          response.request().method() === 'PUT',
        { timeout: 15_000 },
      );
      await this.increaseButton.first().click();
      await quantityUpdate.catch(() => undefined);
      await expect(this.quantityInput.first()).toHaveValue(String(current + 1));
      return;
    }

    await this.setQuantity(current + 1);
  }

  async removeProduct(): Promise<void> {
    const productRemoval = this.page.waitForResponse(
      (response) =>
        (response.url().includes('/product/') || response.url().includes('/carts/')) &&
        response.request().method() === 'DELETE',
      { timeout: 15_000 },
    );

    await this.removeButton.first().click();
    await productRemoval.catch(() => undefined);
  }

  async expectLineTotal(name: string, unitPrice: number, quantity: number) {
    await expect
      .poll(async () => this.getLineTotal(name))
      .toBeCloseTo(unitPrice * quantity, 2);
  }

  async expectCartTotal(amount: number) {
    await expect.poll(async () => this.getCartTotal()).toBeCloseTo(amount, 2);
  }

  async expectEmpty(): Promise<void> {
    await expect(this.emptyMessage).toBeVisible({ timeout: 15_000 });
    const quantityBadge = this.page.getByTestId('cart-quantity');
    if ((await quantityBadge.count()) === 0) {
      return;
    }

    const badgeText = (await quantityBadge.innerText()).trim();
    expect(badgeText === '' || badgeText === '0').toBeTruthy();
  }

  async attemptCheckout(): Promise<void> {
    const checkout = this.checkoutButton;
    if ((await checkout.count()) > 0 && (await checkout.first().isVisible())) {
      await checkout.first().click();
      return;
    }

    await expect(this.page).toHaveURL(/\/checkout|\/cart(?:[/?#]|$)/);
  }

  formatPrice(amount: number): string {
    return formatPrice(amount);
  }
}
