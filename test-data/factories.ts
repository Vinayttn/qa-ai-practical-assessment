import { requireEnv } from '../utils/env';
import type { RegisterUserRequest } from '../api/types';

export type TestUser = {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  dob: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postcode: string;
  phone: string;
};

export function getLoginUser() {
  return {
    email: requireEnv('TEST_USER_EMAIL'),
    password: requireEnv('TEST_USER_PASSWORD'),
  };
}

export function createRegistrationPassword(runId: string): string {
  // Unique per run so hosted breach checks do not reject a shared password.
  const suffix = runId.replace(/\D/g, '').slice(-10) || Date.now().toString();
  return `Qa!${suffix}aA1`;
}

export function createTestUser(runId: string): TestUser {
  return {
    first_name: 'Test',
    last_name: 'Customer',
    email: `qa.customer+${runId}@example.test`,
    password: createRegistrationPassword(runId),
    dob: '1990-01-01',
    address: '1 Test Street',
    city: 'Test City',
    state: 'Test State',
    country: 'India',
    postcode: '400001',
    phone: '9999999999',
  };
}

export function createApiUser(runId: string): RegisterUserRequest {
  return {
    first_name: 'Test',
    last_name: 'Customer',
    email: `qa.customer+${runId}@example.test`,
    password: createRegistrationPassword(runId),
    dob: '1990-01-01',
    phone: '9999999999',
    address: {
      street: 'Test Street',
      house_number: '1',
      city: 'Test City',
      state: 'Test State',
      country: 'India',
      postal_code: '400001',
    },
  };
}

export function createCheckoutData(cartId: string) {
  return {
    billing_street: 'Autarboulevard 1',
    billing_city: 'Stroe',
    billing_state: 'Groningen',
    billing_country: 'NL',
    billing_postal_code: '1011AB',
    payment_method: 'cash-on-delivery',
    payment_details: {},
    cart_id: cartId,
  } as const;
}

export function getBillingAddress() {
  return {
    street: 'Autarboulevard 1',
    city: 'Stroe',
    state: 'Groningen',
    country: 'NL',
    postalCode: '1011AB',
  } as const;
}

export const productSelection = {
  inStock: { in_stock: true, excludeRestricted: true },
  outOfStock: { in_stock: false },
  restricted: { rule: 'one-per-customer' },
} as const;
