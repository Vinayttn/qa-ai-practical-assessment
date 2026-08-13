import type { APIResponse } from '@playwright/test';
import type { ApiClient } from './client';
import { expectJson, expectNoContent, expectStatus } from './response';
import type {
  CartCreated,
  CartItemPayload,
  CartResponse,
} from './types';

export class CartApi {
  constructor(private readonly client: ApiClient) {}

  create(): Promise<APIResponse> {
    return this.client.post('/carts');
  }

  async createCart(): Promise<string> {
    const body = await expectJson<CartCreated>(await this.create(), 201);
    return body.id;
  }

  addItem(cartId: string, item: CartItemPayload): Promise<APIResponse> {
    return this.client.post(`/carts/${cartId}`, { data: item });
  }

  async addProduct(
    cartId: string,
    productId: string,
    quantity = 1,
  ): Promise<void> {
    await expectStatus(
      await this.addItem(cartId, { product_id: productId, quantity }),
      200,
    );
  }

  get(cartId: string): Promise<APIResponse> {
    return this.client.get(`/carts/${cartId}`);
  }

  async getCart(cartId: string): Promise<CartResponse> {
    return expectJson<CartResponse>(await this.get(cartId), 200);
  }

  updateQuantity(
    cartId: string,
    item: CartItemPayload,
  ): Promise<APIResponse> {
    return this.client.put(`/carts/${cartId}/product/quantity`, {
      data: item,
    });
  }

  async setQuantity(
    cartId: string,
    productId: string,
    quantity: number,
  ): Promise<void> {
    await expectStatus(
      await this.updateQuantity(cartId, {
        product_id: productId,
        quantity,
      }),
      200,
    );
  }

  removeProduct(cartId: string, productId: string): Promise<APIResponse> {
    return this.client.delete(`/carts/${cartId}/product/${productId}`);
  }

  async deleteProduct(cartId: string, productId: string): Promise<void> {
    await expectNoContent(await this.removeProduct(cartId, productId), 204);
  }

  delete(cartId: string): Promise<APIResponse> {
    return this.client.delete(`/carts/${cartId}`);
  }

  async deleteCart(cartId: string): Promise<void> {
    await expectNoContent(await this.delete(cartId), 204);
  }

  async createWithProduct(
    productId: string,
    quantity = 1,
  ): Promise<{ cartId: string }> {
    const cartId = await this.createCart();
    await this.addProduct(cartId, productId, quantity);
    return { cartId };
  }
}
