import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export class ProductDetailPage extends BasePage {
  readonly name: Locator;
  readonly price: Locator;
  readonly image: Locator;
  readonly description: Locator;
  readonly addToCartButton: Locator;

  constructor(page: Page) {
    super(page);
    this.name = page.getByRole('heading', { level: 1 });
    this.price = page.getByText(/\$\d+\.\d{2}/).first();
    this.image = page.getByRole('img', { name: /.+/ }).first();
    this.description = page.getByRole('paragraph').filter({ hasText: /.{40,}/ });
    this.addToCartButton = page.getByRole('button', {
      name: /add to cart/i,
    });
  }

  async expectLoaded(name: string, price: string): Promise<void> {
    await expect(this.page).toHaveURL(/\/product\//);
    await expect(this.name).toHaveText(name);
    await expect(this.page.getByText(price, { exact: true })).toBeVisible();
    await expect(this.image).toBeVisible();
    await expect(this.description).not.toBeEmpty();
    await expect(this.addToCartButton).toBeEnabled();
    await expect(this.page.getByTestId('out-of-stock')).toHaveCount(0);
  }

  async addToCart(): Promise<void> {
    const cartQuantity = this.page.getByTestId('cart-quantity');
    const quantityBefore =
      (await cartQuantity.count()) > 0
        ? Number((await cartQuantity.innerText()).trim()) || 0
        : 0;

    await this.addToCartButton.click();
    await expect(cartQuantity).toHaveText(String(quantityBefore + 1), {
      timeout: 15_000,
    });
  }
}
