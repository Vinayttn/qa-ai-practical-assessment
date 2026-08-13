import { chromium } from 'playwright';

const baseUrl = 'https://practicesoftwaretesting.com';
const findings = [];

function note(area, observation) {
  findings.push({ area, observation });
}

function byTest(page, id) {
  return page.locator(`[data-test="${id}"]`);
}

async function safe(step, fn) {
  try {
    await fn();
  } catch (error) {
    note(
      'Error handling',
      `${step}: ${error instanceof Error ? error.message.split('\n')[0] : String(error)}`,
    );
  }
}

const browser = await chromium.launch();
const context = await browser.newContext();
const page = await context.newPage();

try {
  await safe('homepage', async () => {
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await byTest(page, 'search-query').waitFor({ state: 'visible', timeout: 30000 });
    note('Navigation', `Homepage loaded; search box visible at ${page.url()}.`);
  });

  await safe('empty search', async () => {
    await byTest(page, 'search-query').fill('');
    await byTest(page, 'search-submit').click();
    await page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
    const body = await page.locator('body').innerText();
    note(
      'Search',
      body.includes('Searched for:')
        ? 'Empty search shows a "Searched for:" header.'
        : 'Empty search does not show a "Searched for:" header.',
    );
  });

  await safe('special search', async () => {
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await byTest(page, 'search-query').fill('@@@@');
    await byTest(page, 'search-submit').click();
    await page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
    const countLine = (await page.locator('body').innerText()).match(
      /\d+ products found[^\n]*/i,
    )?.[0];
    note(
      'Search',
      countLine ? `Query "@@@@" shows "${countLine}".` : 'Query "@@@@" shows no product-count line.',
    );
  });

  await safe('pliers search', async () => {
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await byTest(page, 'search-reset').click().catch(() => {});
    await byTest(page, 'search-query').fill('Pliers');
    await byTest(page, 'search-submit').click();
    await page.getByRole('heading', { level: 3 }).waitFor({ timeout: 20000 });
    const header = await page.getByRole('heading', { level: 3 }).innerText();
    const names = await page
      .locator('[data-test^="product-"] [data-test="product-name"]')
      .allTextContents();
    const mismatches = names.filter((n) => !n.toLowerCase().includes('pliers'));
    note(
      'Search',
      `${header}. Page-1 names without "Pliers": ${mismatches.map((n) => n.trim()).join(', ') || 'none'}.`,
    );
  });

  await safe('sort', async () => {
    await byTest(page, 'sort').selectOption({ label: 'Price (Low - High)' });
    await page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
    const prices = await page
      .locator('[data-test^="product-"] [data-test="product-price"]')
      .allTextContents();
    note('Search', `Sorted page-1 prices: ${prices.map((p) => p.trim()).join(', ')}.`);
  });

  await safe('malformed login', async () => {
    await page.goto(`${baseUrl}/auth/login`, { waitUntil: 'domcontentloaded' });
    await byTest(page, 'email').fill('not-an-email');
    await byTest(page, 'password').fill('short');
    await byTest(page, 'login-submit').click();
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
    const body = await page.locator('body').innerText();
    note(
      'Login',
      `Malformed login stayed on ${page.url()}. Visible error text: ${body.match(/invalid|required|email/i)?.[0] ?? 'none detected'}.`,
    );
  });

  await safe('blank login', async () => {
    await page.goto(`${baseUrl}/auth/login`, { waitUntil: 'domcontentloaded' });
    await byTest(page, 'email').fill('');
    await byTest(page, 'password').fill('');
    await byTest(page, 'login-submit').click();
    note('Login', `Blank login remained on ${page.url()}.`);
  });

  let productName = '';
  await safe('add to cart', async () => {
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await page.locator('[data-test^="product-"]').first().click();
    await page.waitForURL(/\/product\//);
    productName = await page.getByRole('heading', { level: 1 }).innerText();
    await page.getByRole('button', { name: /add to cart/i }).click();
    await byTest(page, 'cart-quantity').waitFor({ state: 'visible', timeout: 15000 });
    note(
      'Cart',
      `Added "${productName}". Nav cart badge: "${await byTest(page, 'cart-quantity').innerText()}".`,
    );
  });

  await safe('cart page', async () => {
    await page.goto(`${baseUrl}/cart`, { waitUntil: 'domcontentloaded' });
    const body = await page.locator('body').innerText();
    note(
      'Cart',
      `/cart ${body.includes(productName) ? 'lists' : 'does not list'} "${productName}". Table: ${(await page.getByRole('table').count()) > 0}.`,
    );
  });

  await safe('checkout', async () => {
    await page.goto(`${baseUrl}/checkout`, { waitUntil: 'domcontentloaded' });
    const body = await page.locator('body').innerText();
    note(
      'Checkout',
      `/checkout at ${page.url()}. Checkout wizard text visible: ${/billing|payment|sign in|place order/i.test(body)}. Product listed: ${productName ? body.includes(productName) : false}.`,
    );
  });

  await safe('oos product', async () => {
    await page.goto(`${baseUrl}/product/01KZWH0ET8BCGX1X334X9235F5`, {
      waitUntil: 'domcontentloaded',
    });
    const name = await page.getByRole('heading', { level: 1 }).innerText();
    note(
      'Boundary cases',
      `"${name}" out-of-stock label: ${await byTest(page, 'out-of-stock').isVisible().catch(() => false)}. Add enabled: ${await page.getByRole('button', { name: /add to cart/i }).isEnabled().catch(() => false)}.`,
    );
  });

  await safe('qty boundary', async () => {
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await page.locator('[data-test^="product-"]').first().click();
    const qty = page.getByRole('spinbutton', { name: /quantity/i });
    if (await qty.count()) {
      await qty.fill('999');
      note('Boundary cases', `Quantity spinbutton value after entering 999: "${await qty.inputValue()}".`);
    } else {
      note('Boundary cases', 'No quantity spinbutton on first in-stock product detail.');
    }
  });
} finally {
  await browser.close();
}

console.log(JSON.stringify(findings, null, 2));
