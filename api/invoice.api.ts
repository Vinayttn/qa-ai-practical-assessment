import type { APIResponse } from '@playwright/test';
import type { ApiClient } from './client';
import { expectJson } from './response';
import type {
  GuestInvoiceRequest,
  Invoice,
  InvoiceRequest,
  PaginatedInvoices,
} from './types';

export class InvoiceApi {
  constructor(private readonly client: ApiClient) {}

  create(payload: InvoiceRequest): Promise<APIResponse> {
    return this.client.post('/invoices', { data: payload });
  }

  async createInvoice(payload: InvoiceRequest): Promise<Invoice> {
    return expectJson<Invoice>(await this.create(payload), [200, 201]);
  }

  createGuest(payload: GuestInvoiceRequest): Promise<APIResponse> {
    return this.client.post('/invoices/guest', { data: payload });
  }

  async createGuestInvoice(payload: GuestInvoiceRequest): Promise<Invoice> {
    return expectJson<Invoice>(await this.createGuest(payload), 200);
  }

  createCod(cartId: string, billing: Omit<
    InvoiceRequest,
    'payment_method' | 'payment_details' | 'cart_id'
  >): Promise<APIResponse> {
    return this.create({
      ...billing,
      cart_id: cartId,
      payment_method: 'cash-on-delivery',
      payment_details: {},
    });
  }

  async createCodInvoice(
    cartId: string,
    billing: Omit<
      InvoiceRequest,
      'payment_method' | 'payment_details' | 'cart_id'
    >,
  ): Promise<Invoice> {
    return expectJson<Invoice>(await this.createCod(cartId, billing), 200);
  }

  list(page?: number): Promise<APIResponse> {
    return this.client.get('/invoices', {
      params: page === undefined ? undefined : { page },
    });
  }

  async getInvoices(page?: number): Promise<PaginatedInvoices> {
    return expectJson<PaginatedInvoices>(await this.list(page), 200);
  }

  getById(invoiceId: string): Promise<APIResponse> {
    return this.client.get(`/invoices/${invoiceId}`);
  }

  async getInvoice(invoiceId: string): Promise<Invoice> {
    return expectJson<Invoice>(await this.getById(invoiceId), 200);
  }

  search(q: string, page?: number): Promise<APIResponse> {
    return this.client.get('/invoices/search', {
      params: {
        q,
        ...(page === undefined ? {} : { page }),
      },
    });
  }
}
