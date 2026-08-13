import type { APIResponse } from '@playwright/test';
import type { ApiClient } from './client';
import { expectJson, expectStatus } from './response';
import type {
  LoginCredentials,
  RegisterUserRequest,
  TokenResponse,
} from './types';

export class AuthApi {
  constructor(private readonly client: ApiClient) {}

  login(credentials: LoginCredentials): Promise<APIResponse> {
    return this.client.post('/users/login', { data: credentials });
  }

  async loginAndStoreToken(
    credentials: LoginCredentials,
  ): Promise<TokenResponse> {
    const token = await expectJson<TokenResponse>(
      await this.login(credentials),
      200,
    );

    this.client.setToken(token.access_token);
    return token;
  }

  register(payload: RegisterUserRequest): Promise<APIResponse> {
    return this.client.post('/users/register', { data: payload });
  }

  me(): Promise<APIResponse> {
    return this.client.get('/users/me');
  }

  async getCurrentUser<T = Record<string, unknown>>(): Promise<T> {
    return expectJson<T>(await this.me(), 200);
  }

  refresh(): Promise<APIResponse> {
    return this.client.get('/users/refresh');
  }

  async refreshAndStoreToken(): Promise<TokenResponse> {
    const token = await expectJson<TokenResponse>(await this.refresh(), 200);
    this.client.setToken(token.access_token);
    return token;
  }

  logout(): Promise<APIResponse> {
    return this.client.get('/users/logout');
  }

  async logoutAndClearToken(): Promise<void> {
    await expectStatus(await this.logout(), 200);
    this.client.clearToken();
  }
}
