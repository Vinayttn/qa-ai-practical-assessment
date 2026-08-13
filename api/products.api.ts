import type { APIResponse } from '@playwright/test';
import type { ApiClient } from './client';
import { expectJson } from './response';
import type {
  PaginatedProducts,
  Product,
  ProductListQuery,
} from './types';

export class ProductsApi {
  constructor(private readonly client: ApiClient) {}

  list(query: ProductListQuery = {}): Promise<APIResponse> {
    return this.client.get('/products', { params: query });
  }

  async getProducts(query: ProductListQuery = {}): Promise<PaginatedProducts> {
    return expectJson<PaginatedProducts>(await this.list(query), 200);
  }

  getById(productId: string): Promise<APIResponse> {
    return this.client.get(`/products/${productId}`);
  }

  async getProduct(productId: string): Promise<Product> {
    return expectJson<Product>(await this.getById(productId), 200);
  }

  search(q: string, page?: number): Promise<APIResponse> {
    return this.client.get('/products/search', {
      params: {
        q,
        ...(page === undefined ? {} : { page }),
      },
    });
  }

  async searchProducts(q: string, page?: number): Promise<PaginatedProducts> {
    return expectJson<PaginatedProducts>(await this.search(q, page), 200);
  }

  async findFirstInStock(
    query: ProductListQuery = { page: 1 },
  ): Promise<Product> {
    const products = await this.getProducts(query);
    const match = products.data.find((product) => product.in_stock);

    if (!match) {
      throw new Error('No in-stock product found in catalog response');
    }

    return match;
  }
}
