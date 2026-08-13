import { expect, test } from '../../fixtures/test.fixture';
import { authenticateNewUser } from '../api/api-test-setup';
import { tags } from '../../utils/tags';

test(`TC-002 customer logs in with valid credentials ${tags.smoke}`, async ({
  api,
  loginPage,
  page,
}, testInfo) => {
  // Seeded customer can be locked on the shared host; use a disposable registered user.
  const user = await authenticateNewUser(api, testInfo.workerIndex);
  api.clearToken();

  await loginPage.open();

  await expect(loginPage.emailInput).toBeVisible();
  await expect(loginPage.passwordInput).toBeVisible();
  await expect(loginPage.submitButton).toBeEnabled();

  await loginPage.submit(user.email, user.password);
  await loginPage.expectAuthenticated();
  await loginPage.openUserMenu();
  await expect(loginPage.signOutLink).toBeVisible();
  await expect(page).not.toHaveURL(/\/auth\/login(?:[/?#]|$)/);
});
