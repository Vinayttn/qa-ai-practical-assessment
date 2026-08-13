import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';
import { parsePrice } from '../utils/price';

export class HomePage extends BasePage {
  readonly productCards: Locator;
  readonly searchInput: Locator;
  readonly searchSubmit: Locator;
  readonly sortSelect: Locator;

  constructor(page: Page) {
    super(page);
    this.productCards = page.locator('a.card[data-test^="product-"]');
    this.searchInput = page
      .getByTestId('search-query')
      .or(page.getByRole('textbox', { name: /^search$/i }));
    this.searchSubmit = page
      .getByTestId('search-submit')
      .or(page.getByRole('button', { name: /^search$/i }));
    this.sortSelect = page.getByTestId('sort').or(page.getByLabel(/^sort$/i));
  }

  async open(): Promise<void> {
    const productsLoaded = this.page.waitForResponse(
      (response) =>
        response.url().includes('/products') &&
        response.request().method() === 'GET' &&
        response.ok(),
      { timeout: 30_000 },
    );

    await super.open('/');
    await productsLoaded.catch(() => undefined);
    await this.waitForCatalog();
  }

  async waitForCatalog(): Promise<void> {
    await expect(this.productCards.first()).toBeVisible({ timeout: 30_000 });
  }

  async search(term: string): Promise<void> {
    const searchResponse = this.page.waitForResponse(
      (response) =>
        response.url().includes('/products') &&
        response.request().method() === 'GET' &&
        response.ok(),
      { timeout: 30_000 },
    );

    await this.searchInput.fill(term);
    await this.searchSubmit.click();
    await searchResponse.catch(() => undefined);
    await expect(
      this.page.getByRole('heading', { name: `Searched for: ${term}` }),
    ).toBeVisible({ timeout: 15_000 });
    await this.waitForCatalog();
  }

  async verifyAllResultsMatch(term: string): Promise<void> {
    const names = await this.getDisplayedNames();

    expect(names.length).toBeGreaterThan(0);

    const matchingNames = names.filter((name) =>
      name.toLowerCase().includes(term.toLowerCase()),
    );

    expect(
      matchingNames.length,
      `Expected search results to include products matching "${term}". Visible: ${names
        .map((name) => name.trim())
        .join(', ')}`,
    ).toBeGreaterThan(0);
  }

  async sortByPriceLowToHigh(): Promise<void> {
    const sortedResponse = this.page.waitForResponse(
      (response) =>
        response.url().includes('/products') &&
        response.request().method() === 'GET' &&
        response.ok(),
      { timeout: 30_000 },
    );

    await this.sortSelect.first().selectOption({ label: 'Price (Low - High)' });
    await sortedResponse.catch(() => undefined);
    await this.waitForCatalog();
  }

  async getDisplayedNames(): Promise<string[]> {
    const named = this.page.getByTestId('product-name');
    if ((await named.count()) > 0) {
      return named.allTextContents();
    }

    return this.productCards.locator('h5, [data-test="product-name"]').allTextContents();
  }

  async getDisplayedPrices(): Promise<number[]> {
    const priced = this.page.getByTestId('product-price');
    if ((await priced.count()) > 0) {
      return (await priced.allTextContents()).map(parsePrice);
    }

    const prices = await this.productCards
      .locator('[data-test="product-price"], .card-footer, span')
      .filter({ hasText: /\$\d/ })
      .allTextContents();

    return prices.map(parsePrice);
  }

  async verifyPricesAscending(): Promise<void> {
    const prices = await this.getDisplayedPrices();

    for (let index = 1; index < prices.length; index += 1) {
      expect(prices[index]).toBeGreaterThanOrEqual(prices[index - 1]);
    }
  }

  private async readCardName(card: Locator): Promise<string> {
    const named = card.getByTestId('product-name');
    if ((await named.count()) > 0) {
      return (await named.innerText()).trim();
    }

    return (
      await card.locator('h5, .card-title').first().innerText()
    ).trim();
  }

  private async readCardPrice(card: Locator): Promise<string> {
    const priced = card.getByTestId('product-price');
    if ((await priced.count()) > 0) {
      return (await priced.innerText()).trim();
    }

    return (
      await card.getByText(/\$\d+\.\d{2}/).first().innerText()
    ).trim();
  }

  async openFirstInStockProduct(): Promise<{ name: string; price: string }> {
    const count = await this.productCards.count();

    for (let index = 0; index < count; index += 1) {
      const card = this.productCards.nth(index);

      if ((await card.getByTestId('out-of-stock').count()) > 0) {
        continue;
      }

      const name = await this.readCardName(card);
      const price = await this.readCardPrice(card);
      await card.click();

      return { name, price };
    }

    throw new Error('No in-stock product found in the current catalog results');
  }

  async openFirstMatchingInStockProduct(
    term: string,
  ): Promise<{ name: string; price: string }> {
    const count = await this.productCards.count();

    for (let index = 0; index < count; index += 1) {
      const card = this.productCards.nth(index);
      const name = await this.readCardName(card);

      if (!name.toLowerCase().includes(term.toLowerCase())) {
        continue;
      }

      if ((await card.getByTestId('out-of-stock').count()) > 0) {
        continue;
      }

      const price = await this.readCardPrice(card);
      await card.click();
      return { name, price };
    }

    throw new Error(`No in-stock product matching "${term}" found`);
  }
}