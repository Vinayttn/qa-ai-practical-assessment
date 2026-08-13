import type {
  APIRequestContext,
  APIResponse,
} from '@playwright/test';

type RequestOptions = Parameters<APIRequestContext['get']>[1];

const defaultApiBaseUrl = 'https://api.practicesoftwaretesting.com';

export class ApiClient {
  private token: string | undefined;

  constructor(
    private readonly request: APIRequestContext,
    private readonly baseUrl = process.env.API_BASE_URL ?? defaultApiBaseUrl,
  ) {}

  getBaseUrl(): string {
    return this.baseUrl.replace(/\/$/, '');
  }

  setToken(token: string): void {
    this.token = token;
  }

  clearToken(): void {
    this.token = undefined;
  }

  getToken(): string | undefined {
    return this.token;
  }

  get(path: string, options?: RequestOptions): Promise<APIResponse> {
    return this.request.get(this.url(path), this.withAuth(options));
  }

  post(path: string, options?: RequestOptions): Promise<APIResponse> {
    return this.request.post(this.url(path), this.withAuth(options));
  }

  put(path: string, options?: RequestOptions): Promise<APIResponse> {
    return this.request.put(this.url(path), this.withAuth(options));
  }

  delete(path: string, options?: RequestOptions): Promise<APIResponse> {
    return this.request.delete(this.url(path), this.withAuth(options));
  }

  private url(path: string): string {
    if (/^https?:\/\//i.test(path)) {
      return path;
    }

    return `${this.getBaseUrl()}/${path.replace(/^\//, '')}`;
  }

  private withAuth(options?: RequestOptions): RequestOptions {
    if (!this.token) {
      return options;
    }

    return {
      ...options,
      headers: {
        ...(options?.headers ?? {}),
        Authorization: `Bearer ${this.token}`,
      },
    };
  }
}
