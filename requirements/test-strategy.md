# Test Strategy — Practice Software Testing Toolshop (v5.0)

## Overview

| Item | Detail |
|------|--------|
| **AUT** | [https://practicesoftwaretesting.com/](https://practicesoftwaretesting.com/) |
| **API** | [https://api.practicesoftwaretesting.com](https://api.practicesoftwaretesting.com) |
| **Sources** | `requirements/requirement-analysis.md`, `requirements/risk-analysis.md` |
| **Tools** | Playwright (UI), API client / Prism (API contract), manual + exploratory |

**Approach:** API-first smoke on shared hosted environment; expand UI automation after manual validation of purchase path (R-X-03). Prioritize risks marked High / P1.

---

## Scope

| # | Feature | In scope |
|---|---------|----------|
| 1 | Registration | UI + API |
| 2 | Login / logout / forgot-password | UI + API |
| 3 | Product search & browse | UI + API |
| 4 | Product details | UI + API |
| 5 | Cart (add, update, remove) | UI + API |
| 6 | Checkout (auth + guest) | UI + API |
| 7 | Cash on Delivery (COD) | UI + API |
| 8 | Invoice (create, list, scoping) | UI + API |

---

## Out of Scope

| Item | Reason |
|------|--------|
| Admin PIM / reporting (`/reports/*`) | Not in ecommerce flow scope; API-only admin surface |
| Favorites / wishlist | Out of assessment feature list |
| Contact / messaging | Out of assessment feature list |
| TOTP / Google OAuth | Documented but optional; P3 backlog |
| Non-COD payment UI flows (initial phase) | API regression only until UI checkout validated |
| PDF download UI | API regression; `/account` Cloudflare blocks UI automation |
| Mobile app | Separate channel; not in web assessment |
| Performance / load testing | Not required for this assessment |
| `with-bugs` environment variant | Standard Sprint 5 host only unless explicitly requested |

---

## UI Testing

**Target:** Angular 20 storefront — catalog, auth, cart, checkout, confirmation.

**Status:** Many UI areas unverified (detail page, cart, checkout wizard). Smoke = minimal; regression expands after manual pass.

| # | Test | Priority |
|---|------|----------|
| 1 | Homepage loads with product grid | Smoke |
| 2 | Login with seeded customer credentials | Smoke |
| 3 | Apply sort filter — product list updates | Regression |
| 4 | Search by keyword — matching products shown | Regression |
| 5 | Product detail — name, price, image, stock visible | Regression |
| 6 | Add to cart from product detail | Regression |
| 7 | Cart — update qty, remove item, proceed to checkout | Regression |
| 8 | E2E: browse → cart → checkout (COD) → confirmation | Regression |

**Notes:** Prefer `data-test` / stable selectors where available. Handle Cloudflare on `/account` with documented skip or manual gate (R-LOG-04).

---

## API Testing

**Target:** OpenAPI v5.0.0 — Bearer auth, cart, invoices, payment check.

| # | Test | Priority |
|---|------|----------|
| 1 | `GET /products?page=1` — paginated response | Smoke |
| 2 | `POST /users/login` → `GET /users/me` | Smoke |
| 3 | Cart lifecycle: create → add → get | Smoke |
| 4 | `POST /payment/check` + `POST /invoices` (COD, auth) | Smoke |
| 5 | `POST /invoices/guest` (COD) | Smoke |
| 6 | `GET /invoices` — customer sees own orders only | Smoke |
| 7 | `GET /products/search?q=` + filter params (`sort`, `by_brand`) | Regression |
| 8 | All 5 payment methods via `POST /payment/check` | Regression |

**Notes:** Validate against OpenAPI schemas. Use Prism proxy for contract checks where configured.

### Current Implementation Status

The tables above define the target strategy, not the current implemented suite. The current suite remains within the eight-test limit:

- UI: 4 automated tests (TC-002, TC-004, TC-005, TC-006); the remaining manual cases are not automated.
- API: 8 automated tests (API-001–API-008). Latest run: 5 passed (products, cart lifecycle, invalid-token invoice) and 3 register-dependent tests failed because the configured registration password was rejected by the hosted API.
- The planned guest-invoice, invoice-list/scoping, payment-check, product-search/filter, and payment-method coverage has not been automated.

---

## Smoke

**Goal:** Confirm critical path in &lt;15 min. Run on every commit / PR.

| # | Test | Layer |
|---|------|-------|
| 1 | Homepage product grid visible | UI |
| 2 | `GET /products?page=1` (9 items, total 50) | API |
| 3 | Login → Bearer token → `GET /users/me` | API |
| 4 | Create cart → add in-stock product → `GET` cart | API |
| 5 | `POST /payment/check` COD `{}` | API |
| 6 | `POST /invoices` COD + billing + `cart_id` | API |
| 7 | `POST /invoices/guest` + guest fields + COD | API |
| 8 | `GET /invoices` own data; cross-user `GET` → `401`/`404` | API |

**Defer from smoke:** registration UI, detail add-to-cart UI, cart/checkout UI, `/account`, out-of-stock.

---

## Regression

**Goal:** Broader functional coverage after smoke passes. Run nightly or pre-release.

| # | Area | Test |
|---|------|------|
| 1 | Auth | Invalid login, logout, token refresh, forgot-password (disposable user) |
| 2 | Catalog | UI vs API filter cross-check (sort, brand, category, price) |
| 3 | Catalog | Parent vs subcategory browse; eco-friendly toggle |
| 4 | Product | Out-of-stock add blocked; Thor Hammer one-per-customer |
| 5 | Cart | Update qty, remove, persistence on refresh, post-checkout `cart_id` reuse |
| 6 | Checkout | UI authenticated + guest E2E (COD); empty cart blocked |
| 7 | Invoice | Totals math; PDF poll → download with `invoice_number` |
| 8 | E2E UI | Full browse → checkout → confirmation (R-X-03) |

---

## Negative Testing

| # | Test | Expected |
|---|------|----------|
| 1 | Login with wrong password | Auth failure |
| 2 | `GET /users/me` without token | `401` |
| 3 | Register duplicate email | `409` |
| 4 | Add non-existent `product_id` to cart | `404` |
| 5 | `POST /invoices` without auth token | `401` |
| 6 | `POST /invoices` missing billing fields | `422` |
| 7 | Customer A accesses customer B invoice by ID | `401` or `404` |
| 8 | `GET /products/search` without `q` | Error response |

---

## Edge Testing

| # | Test | Notes |
|---|------|-------|
| 1 | Token near `expires_in` boundary during checkout | R-LOG-01 |
| 2 | Password at min length (8 chars, all classes) on register | Boundary |
| 3 | DOB at 18 / 75 year boundary | Boundary |
| 4 | Price filter at slider limits (0, 1100) | Observed range |
| 5 | Last pagination page (`page=6`) | 50 products, 9/page |
| 6 | Re-add same product — qty updated in cart | Documented API behavior |
| 7 | `cart_id` reuse after invoice created | R-CRT-03 |
| 8 | PDF download before status `COMPLETED` | R-INV-03 |

---

## Exploratory Testing

**Charter-based sessions** (time-boxed 60–90 min). Log findings in `exploratory/exploratory-testing-notes.md`.

| # | Charter | Focus |
|---|---------|-------|
| 1 | First-time buyer (guest) | Browse → guest checkout COD → confirmation |
| 2 | Returning customer | Login → cart → checkout → order history |
| 3 | Catalog discovery | Filters, search, parent category empty state |
| 4 | Stock & limits | Out-of-stock product, Thor Hammer second purchase |
| 5 | Checkout chaos | Back button, refresh mid-wizard, token expiry |
| 6 | Payment variety | Switch methods mid-checkout; invalid card details |
| 7 | UI vs API drift | Network tab — map UI actions to API calls |
| 8 | Account & recovery | Forgot-password impact on seeded accounts |

---

## Automation Strategy

| Layer | Tool | Scope | When |
|-------|------|-------|------|
| **API smoke** | Playwright `request` / fetch + OpenAPI assertions | Tests 1–8 in Smoke table | Every PR |
| **API regression** | Same + Prism contract proxy | Negative, edge, all payment methods | Nightly |
| **UI smoke** | Playwright | Homepage + login only (until validated) | Every PR |
| **UI regression** | Playwright Page Object Model | Catalog, cart, checkout E2E | After manual gate |
| **Manual** | Exploratory charters | Unverified UI areas, Cloudflare routes | Sprint start |
| **CI** | Split jobs: `api-smoke`, `ui-smoke`, `regression` | API job required; UI job may be soft-fail until stable | — |

**Principles:** Seeded accounts for smoke; unique emails for registration tests; fresh cart per API run; no forgot-password on shared seed users (R-LOG-03).

---

## Test Data

| Data | Source | Usage |
|------|--------|-------|
| Customer | `customer@practicesoftwaretesting.com` / `welcome01` | Smoke login, checkout |
| Admin | `admin@practicesoftwaretesting.com` / `welcome01` | Invoice scoping regression |
| Second customer | `customer2@practicesoftwaretesting.com` / `welcome01` | Cross-user invoice negative |
| In-stock product | From `GET /products` (e.g. Combination Pliers) | Cart / checkout |
| Out-of-stock product | Long Nose Pliers (`in_stock: false`) | Edge / negative |
| Thor Hammer | Product with one-per-customer description | Edge charter |
| Registration | `user+{timestamp}@test.example` | API register — avoid `409` |
| Billing address | Valid fixture per `InvoiceRequest` | Checkout / invoice API |
| Guest checkout | Unique guest email + name per run | `POST /invoices/guest` |

**Rules:** Do not run forgot-password on seeded accounts. Create new cart per test run. Document product IDs in `test-data/` when stabilized.

---

## Entry Criteria

| # | Criterion |
|---|-----------|
| 1 | `requirements/requirement-analysis.md` and `risk-analysis.md` reviewed |
| 2 | AUT and API reachable (`practicesoftwaretesting.com`, `api.practicesoftwaretesting.com`) |
| 3 | OpenAPI spec v5.0.0 available for API tests |
| 4 | Playwright + project dependencies installed |
| 5 | Seeded test accounts confirmed working (manual login once) |
| 6 | Manual exploratory pass on UI purchase path completed OR UI scope limited to smoke |
| 7 | Test environment documented (shared hosted — not local Docker) |

---

## Exit Criteria

| # | Criterion |
|---|-----------|
| 1 | API smoke suite (8 tests) passing at 100% |
| 2 | All High / P1 risks (risk-analysis) have at least one executed test |
| 3 | Regression suite executed with pass rate ≥ 95% (known env issues documented) |
| 4 | Negative tests for auth, cart, invoice scoping executed |
| 5 | At least one exploratory session completed with findings logged |
| 6 | UI E2E purchase path executed (manual or automated) with evidence |
| 7 | Known assumptions from requirement-analysis marked verified or logged as defects |
| 8 | Execution evidence captured (`reports/`, screenshots, API logs) |

---

## Traceability

| Strategy section | Risk IDs | Requirement features |
|------------------|----------|----------------------|
| Smoke API | R-LOG-01, R-CRT-01, R-COD-01, R-CHK-02, R-INV-01, R-INV-02 | Login, Cart, COD, Checkout, Invoice |
| UI regression | R-PD-01, R-CRT-01, R-CHK-01, R-X-03 | Product, Cart, Checkout |
| Negative | R-INV-02, R-REG-01 | Login, Registration, Cart, Invoice |
| Edge | R-LOG-01, R-PD-02, R-PD-03, R-CRT-03, R-INV-03 | Auth, Product, Cart, Invoice |

---

*Version 1.0 | 2026-08-12*
