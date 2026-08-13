import { expect, test } from '../../fixtures/test.fixture';
import {
  expectJson,
  expectStatus,
  type CartCreated,
  type CartResponse,
  type Invoice,
  type PaginatedProducts,
  type TokenResponse,
} from '../../api/toolshop-api';
import { createCheckoutData } from '../../test-data/factories';
import { tags } from '../../utils/tags';
import {
  authenticateNewUser,
  getInStockProduct,
  registerUser,
  uniqueApiUser,
} from './api-test-setup';

test(`API-001 register a synthetic customer ${tags.regression}`, async ({
  api,
}, testInfo) => {
  const user = uniqueApiUser(testInfo.workerIndex);
  const body = await registerUser(api, user);

  expect(body.password).toBeUndefined();
});

test(`API-002 login returns a usable bearer token ${tags.smoke}`, async ({
  api,
}, testInfo) => {
  const user = uniqueApiUser(testInfo.workerIndex);
  await registerUser(api, user);

  const loginResponse = await api.auth.login({
    email: user.email,
    password: user.password,
  });
  const token = await expectJson<TokenResponse>(loginResponse, 200);

  expect(token.access_token).toEqual(expect.any(String));
  expect(token.token_type.toLowerCase()).toBe('bearer');
  expect(token.expires_in).toBeGreaterThan(0);

  api.setToken(token.access_token);
  const currentUser = await api.auth.getCurrentUser<{
    id: string;
    email: string;
  }>();

  expect(currentUser.id).toEqual(expect.any(String));
  expect(currentUser.email).toBe(user.email);
});

test(`API-003 products return a paginated catalog ${tags.smoke}`, async ({
  api,
}) => {
  const response = await api.products.list({ page: 1 });
  const body = await expectJson<PaginatedProducts>(response, 200);

  expect(body.current_page).toBe(1);
  expect(body.total).toBeGreaterThan(0);
  expect(body.data.length).toBeGreaterThan(0);
  expect(body.data[0]).toEqual(
    expect.objectContaining({
      id: expect.any(String),
      name: expect.any(String),
      price: expect.any(Number),
      in_stock: expect.any(Boolean),
    }),
  );
});

test(`API-004 create an empty cart ${tags.smoke}`, async ({ api }) => {
  const response = await api.cart.create();
  const body = await expectJson<CartCreated>(response, 201);

  expect(body.id).toEqual(expect.any(String));
  expect(body.id.length).toBeGreaterThan(0);
});

test(`API-005 add an in-stock product to a cart ${tags.smoke}`, async ({
  api,
}) => {
  const product = await getInStockProduct(api);
  const cartId = await api.cart.createCart();
  const response = await api.cart.addItem(cartId, {
    product_id: product.id,
    quantity: 1,
  });
  const body = await expectJson<{ result: string }>(response, 200);

  expect(body.result).toMatch(/added|updated/i);
});

test(`API-006 retrieve a cart with its added product ${tags.smoke}`, async ({
  api,
}) => {
  const product = await getInStockProduct(api);
  const { cartId } = await api.cart.createWithProduct(product.id, 1);
  const response = await api.cart.get(cartId);
  const body = await expectJson<CartResponse>(response, 200);

  expect(body.id).toBe(cartId);
  expect(body.cart_items).toEqual(expect.any(Array));
  expect(body.cart_items).toHaveLength(1);
  expect(body.cart_items?.[0].quantity).toBe(1);
  expect(
    body.cart_items?.[0].product_id ?? body.cart_items?.[0].product?.id,
  ).toBe(product.id);
});

test(`API-007 authenticated COD checkout creates an invoice ${tags.smoke}`, async ({
  api,
}, testInfo) => {
  await authenticateNewUser(api, testInfo.workerIndex);
  const product = await getInStockProduct(api);
  const { cartId } = await api.cart.createWithProduct(product.id, 1);
  const response = await api.invoices.create(createCheckoutData(cartId));
  const created = await expectJson<Invoice>(response, [200, 201]);

  expect(created.id).toEqual(expect.any(String));
  expect(created.invoice_number).toEqual(expect.any(String));
  expect(created.total).toEqual(expect.any(Number));
  expect(created.total).toBeGreaterThan(0);

  // Create response may omit line items; GET returns the full invoice.
  const invoice = created.invoicelines?.length
    ? created
    : await api.invoices.getInvoice(created.id);

  expect(invoice.invoicelines).toEqual(expect.any(Array));
  expect(invoice.invoicelines?.length).toBeGreaterThan(0);
  expect(
    invoice.invoicelines?.[0].product_id ??
      invoice.invoicelines?.[0].product?.id,
  ).toBe(product.id);
});

test(`API-008 invoice creation with an invalid token is rejected ${tags.regression}`, async ({
  api,
}) => {
  const invalidToken = 'invalid-test-token';
  api.setToken(invalidToken);

  const response = await api.invoices.create(createCheckoutData('missing-cart'));

  await expectStatus(response, 401);
  const body = (await response.json()) as Record<string, unknown>;
  expect(body).toEqual(expect.any(Object));
  expect(api.getToken()).toBe(invalidToken);
});
