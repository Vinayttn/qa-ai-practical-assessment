import { expect, test } from '../../fixtures/test.fixture';
import {
  searchSortAndOpenInStockProduct,
} from '../../utils/catalog-flow';
import { tags } from '../../utils/tags';

test(`TC-004 customer searches sorts and adds an in-stock product ${tags.regression}`, async ({
  homePage,
  productDetailPage,
  cartPage,
}) => {
  test.setTimeout(90_000);
  const product = await searchSortAndOpenInStockProduct(homePage);

  await productDetailPage.expectLoaded(product.name, product.price);
  await productDetailPage.addToCart();
  await cartPage.open();
  await cartPage.expectProduct(product.name, product.price, 1);
});
