import type { CartPage } from '../pages/cart.page';
import type { HomePage } from '../pages/home.page';
import type { ProductDetailPage } from '../pages/product-detail.page';
import { catalogData } from '../test-data/catalog';

export type CatalogProduct = {
  name: string;
  price: string;
};

export async function addFirstInStockProduct(
  homePage: HomePage,
  productDetailPage: ProductDetailPage,
): Promise<CatalogProduct> {
  await homePage.open();
  await homePage.search(catalogData.searchTerm);
  await homePage.verifyAllResultsMatch(catalogData.searchTerm);

  const product = await homePage.openFirstMatchingInStockProduct(
    catalogData.searchTerm,
  );
  await productDetailPage.expectLoaded(product.name, product.price);
  await productDetailPage.addToCart();

  return product;
}

export async function addInStockProductToCart(
  homePage: HomePage,
  productDetailPage: ProductDetailPage,
  cartPage: CartPage,
): Promise<CatalogProduct> {
  const product = await addFirstInStockProduct(homePage, productDetailPage);
  await cartPage.open();
  await cartPage.expectProduct(product.name, product.price, catalogData.initialQuantity);

  return product;
}

export async function searchSortAndOpenInStockProduct(
  homePage: HomePage,
): Promise<CatalogProduct> {
  await homePage.open();
  await homePage.search(catalogData.searchTerm);
  await homePage.verifyAllResultsMatch(catalogData.searchTerm);
  await homePage.sortByPriceLowToHigh();
  await homePage.verifyPricesAscending();

  return homePage.openFirstMatchingInStockProduct(catalogData.searchTerm);
}
