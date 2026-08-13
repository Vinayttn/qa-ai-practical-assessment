import { expect } from '../../fixtures/test.fixture';
import type {
  Product,
  RegisterUserRequest,
  ToolshopApi,
} from '../../api/toolshop-api';
import { expectJson } from '../../api/response';
import { createApiUser } from '../../test-data/factories';
import { createRunId } from '../../utils/run-id';

export function uniqueApiUser(workerIndex: number): RegisterUserRequest {
  return createApiUser(createRunId(workerIndex));
}

export async function registerUser(
  api: ToolshopApi,
  user: RegisterUserRequest,
): Promise<Record<string, unknown>> {
  const response = await api.auth.register(user);
  const body = await expectJson<Record<string, unknown>>(response, 201);

  expect(body.id).toEqual(expect.any(String));
  expect(body.email).toBe(user.email);
  expect(body.first_name).toBe(user.first_name);
  expect(body.last_name).toBe(user.last_name);

  return body;
}

export async function authenticateNewUser(
  api: ToolshopApi,
  workerIndex: number,
): Promise<RegisterUserRequest> {
  const user = uniqueApiUser(workerIndex);
  await registerUser(api, user);

  const token = await api.auth.loginAndStoreToken({
    email: user.email,
    password: user.password,
  });

  expect(token.access_token).toEqual(expect.any(String));
  expect(token.token_type.toLowerCase()).toBe('bearer');
  expect(token.expires_in).toBeGreaterThan(0);
  expect(api.getToken()).toBe(token.access_token);

  return user;
}

export async function getInStockProduct(api: ToolshopApi): Promise<Product> {
  const product = await api.products.findFirstInStock({ page: 1 });

  expect(product.id).toEqual(expect.any(String));
  expect(product.name).toEqual(expect.any(String));
  expect(product.price).toEqual(expect.any(Number));
  expect(product.in_stock).toBe(true);

  return product;
}
