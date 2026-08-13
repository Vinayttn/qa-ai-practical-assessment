import type { APIResponse } from '@playwright/test';
import { expect } from '@playwright/test';

export async function expectStatus(
  response: APIResponse,
  expected: number | number[],
): Promise<APIResponse> {
  const statuses = Array.isArray(expected) ? expected : [expected];
  expect(
    statuses,
    `Unexpected status ${response.status()} for ${response.url()}`,
  ).toContain(response.status());
  return response;
}

export async function expectJson<T>(
  response: APIResponse,
  expectedStatus: number | number[] = 200,
): Promise<T> {
  await expectStatus(response, expectedStatus);
  return (await response.json()) as T;
}

export async function expectNoContent(
  response: APIResponse,
  expectedStatus = 204,
): Promise<void> {
  await expectStatus(response, expectedStatus);
}
