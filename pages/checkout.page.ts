import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export type BillingAddress = {
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
};

export type CreatedInvoice = {
  id: string;
  invoice_number: string;
};

export class CheckoutPage extends BasePage {
  readonly cartNavigation: Locator;
  readonly continueButton: Locator;
  readonly cashOnDelivery: Locator;
  readonly placeOrderButton: Locator;

  constructor(page: Page) {
    super(page);
    this.cartNavigation = page.getByTestId('nav-cart');
    this.continueButton = page
      .getByTestId('proceed-1')
      .or(page.getByTestId('proceed-2'))
      .or(page.getByTestId('proceed-3'))
      .or(
        page.getByRole('button', {
          name: /^proceed to checkout$|^continue$|^next$/i,
        }),
      );
    this.cashOnDelivery = page
      .getByLabel(/payment method/i)
      .or(page.getByTestId('payment-method'));
    this.placeOrderButton = page
      .getByTestId('finish')
      .or(page.getByRole('button', { name: /place order|confirm/i }));
  }

  async openFromCartNavigation(): Promise<void> {
    await this.cartNavigation.click();
    await expect(this.page).toHaveURL(/\/checkout|\/cart/);
  }

  async continueFromCart(): Promise<void> {
    const proceed = this.page
      .getByTestId('proceed-1')
      .or(this.page.getByRole('button', { name: /^proceed to checkout$/i }));
    await expect(proceed.first()).toBeVisible();
    await proceed.first().click();
  }

  async continueAuthenticatedSignIn(): Promise<void> {
    const proceed = this.page
      .getByTestId('proceed-2')
      .or(this.page.getByRole('button', { name: /^proceed to checkout$|^continue$/i }));
    await expect(proceed.first()).toBeVisible();
    await proceed.first().click();
  }

  async enterBillingAddress(address: BillingAddress): Promise<void> {
    await this.page.getByTestId('street').or(this.page.getByLabel(/street/i)).fill(address.street);
    await this.page.getByTestId('city').or(this.page.getByLabel(/^city/i)).fill(address.city);
    await this.page.getByTestId('state').or(this.page.getByLabel(/^state/i)).fill(address.state);

    const country = this.page.getByTestId('country').or(this.page.getByLabel(/country/i));
    const tagName = await country.evaluate((el) => el.tagName.toLowerCase());
    if (tagName === 'select') {
      const selected = await country
        .selectOption({ value: address.country })
        .then(() => true)
        .catch(() => false);
      if (!selected) {
        await country.selectOption({ label: 'Netherlands' }).catch(async () => {
          await country.selectOption({ label: address.country });
        });
      }
    } else {
      await country.fill(address.country);
    }

    await this.page
      .getByTestId('postal_code')
      .or(this.page.getByLabel(/postal code|postcode|zip/i))
      .fill(address.postalCode);
  }

  async continueFromBilling(): Promise<void> {
    const proceed = this.page
      .getByTestId('proceed-3')
      .or(this.page.getByRole('button', { name: /^proceed to checkout$|^continue$/i }));
    await expect(proceed.first()).toBeVisible();
    await proceed.first().click();
  }

  async selectCashOnDelivery(): Promise<void> {
    const paymentMethod = this.page
      .getByTestId('payment-method')
      .or(this.page.getByLabel(/payment method/i));
    await expect(paymentMethod).toBeVisible();
    await paymentMethod.selectOption({ label: 'Cash on Delivery' });
    await expect(paymentMethod).toHaveValue(/cash-on-delivery|cod/i);
  }

  async placeOrderAndVerifyInvoice(): Promise<CreatedInvoice> {
    await expect(this.placeOrderButton).toBeEnabled();

    const invoiceResponse = this.page.waitForResponse(
      (response) =>
        /\/invoices(?:\/guest)?$/.test(new URL(response.url()).pathname) &&
        response.request().method() === 'POST',
      { timeout: 10_000 },
    );

    await this.placeOrderButton.click();

    const firstAttempt = await invoiceResponse.catch(() => undefined);
    if (firstAttempt) {
      return this.expectCreatedInvoice(firstAttempt);
    }

    await expect(this.placeOrderButton).toBeVisible();
    await expect(this.placeOrderButton).toBeEnabled();

    const retryResponse = this.page.waitForResponse(
      (response) =>
        /\/invoices(?:\/guest)?$/.test(new URL(response.url()).pathname) &&
        response.request().method() === 'POST',
    );

    await this.placeOrderButton.click();
    return this.expectCreatedInvoice(await retryResponse);
  }

  private async expectCreatedInvoice(
    response: Awaited<ReturnType<Page['waitForResponse']>>,
  ): Promise<CreatedInvoice> {
    expect(response.ok()).toBe(true);

    const invoice = (await response.json()) as CreatedInvoice;
    expect(invoice.id).toEqual(expect.any(String));
    expect(invoice.invoice_number).toEqual(expect.any(String));

    return invoice;
  }
}
