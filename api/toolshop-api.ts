import type { APIRequestContext } from '@playwright/test';
import { AuthApi } from './auth.api';
import { CartApi } from './cart.api';
import { ApiClient } from './client';
import { InvoiceApi } from './invoice.api';
import { ProductsApi } from './products.api';

export class ToolshopApi {
  readonly client: ApiClient;
  readonly auth: AuthApi;
  readonly products: ProductsApi;
  readonly cart: CartApi;
  readonly invoices: InvoiceApi;

  constructor(request: APIRequestContext) {
    this.client = new ApiClient(request);
    this.auth = new AuthApi(this.client);
    this.products = new ProductsApi(this.client);
    this.cart = new CartApi(this.client);
    this.invoices = new InvoiceApi(this.client);
  }

  setToken(token: string): void {
    this.client.setToken(token);
  }

  clearToken(): void {
    this.client.clearToken();
  }

  getToken(): string | undefined {
    return this.client.getToken();
  }
}

export * from './types';
export * from './response';
