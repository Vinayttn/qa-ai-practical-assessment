import { expect, test } from '../../fixtures/test.fixture';
import { addInStockProductToCart } from '../../utils/catalog-flow';
import { catalogData } from '../../test-data/catalog';
import { tags } from '../../utils/tags';

test(`TC-005 cart totals update and empty cart cannot proceed to checkout ${tags.regression}`, async ({
  homePage,
  productDetailPage,
  cartPage,
  page,
}) => {
  test.setTimeout(90_000);
  const product = await addInStockProductToCart(
    homePage,
    productDetailPage,
    cartPage,
  );

  const unitPrice = await cartPage.getUnitPrice(product.name);
  const initialTotal = await cartPage.getCartTotal();

  await cartPage.increaseQuantity();
  await cartPage.expectProduct(
    product.name,
    product.price,
    catalogData.updatedQuantity,
  );
  await cartPage.expectLineTotal(
    product.name,
    unitPrice,
    catalogData.updatedQuantity,
  );
  await cartPage.expectCartTotal(initialTotal + unitPrice);

  await page.reload();
  await cartPage.expectProduct(
    product.name,
    product.price,
    catalogData.updatedQuantity,
  );

  await cartPage.removeProduct();
  await cartPage.expectEmpty();
  await cartPage.attemptCheckout();
  // Hosted UI keeps shoppers on the checkout cart step when empty.
  await expect(page).toHaveURL(/\/(cart|checkout)(?:[/?#]|$)/);
  await expect(
    page.getByText(/cart is empty|there are no items/i).or(cartPage.cartNavigation),
  ).toBeVisible();
});
