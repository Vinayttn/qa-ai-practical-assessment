import { expect, test } from '../../fixtures/test.fixture';
import { authenticateNewUser } from '../api/api-test-setup';
import { getBillingAddress } from '../../test-data/factories';
import { addFirstInStockProduct } from '../../utils/catalog-flow';
import { tags } from '../../utils/tags';

test(`TC-006 authenticated customer completes COD checkout ${tags.regression}`, async ({
  api,
  checkoutPage,
  homePage,
  loginPage,
  page,
  productDetailPage,
}, testInfo) => {
  test.setTimeout(90_000);
  // Seeded customer can be locked on the shared host; use a disposable registered user.
  const user = await authenticateNewUser(api, testInfo.workerIndex);
  api.clearToken();
  const billingAddress = getBillingAddress();

  await loginPage.open();
  await loginPage.submit(user.email, user.password);
  await loginPage.expectAuthenticated();

  await addFirstInStockProduct(homePage, productDetailPage);
  await checkoutPage.openFromCartNavigation();
  await checkoutPage.continueFromCart();
  await checkoutPage.continueAuthenticatedSignIn();
  await checkoutPage.enterBillingAddress(billingAddress);
  await checkoutPage.continueFromBilling();
  await checkoutPage.selectCashOnDelivery();
  const invoice = await checkoutPage.placeOrderAndVerifyInvoice();

  await expect(page).toHaveURL(/\/(invoice|order|account|checkout)/);
  await expect(page.getByText(invoice.invoice_number)).toBeVisible({
    timeout: 15_000,
  });
});
