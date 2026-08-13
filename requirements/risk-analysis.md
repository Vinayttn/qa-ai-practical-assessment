# Risk Analysis — Toolshop Ecommerce Flows

## Document Purpose

Risk assessment for **Practice Software Testing Toolshop (v5.0)**, derived from `requirements/requirement-analysis.md`. Focus: **high-value risks** that block purchase flows, expose security issues, or cause UI/API drift.

**AUT:** [https://practicesoftwaretesting.com/](https://practicesoftwaretesting.com/)  
**API:** [https://api.practicesoftwaretesting.com](https://api.practicesoftwaretesting.com)

---

## Legend

| Level | Meaning |
|-------|---------|
| **High** | Blocks purchase flow, security issue, or major unverified UI/API gap |
| **Medium** | Degrades experience, test reliability, or repeat-use flows |
| **Low** | Edge, optional auth (OAuth/TOTP), or backlog |

**Priority:** P1 = smoke + first regression · P2 = regression · P3 = exploratory

---

## Summary Matrix

| Feature | Top risk | Class | Pri |
|---------|----------|-------|-----|
| Registration | UI/API registration mismatch | High | P2 |
| Login | Token expiry interrupts checkout | High | P1 |
| Product search / browse | UI filters ≠ API params; parent category empty | High | P1 |
| Product details | Detail page + add-to-cart unverified; out-of-stock | High | P1 / P2 |
| Cart | Cart UI unverified; persistence; post-checkout `cart_id` | High | P1 |
| Checkout | Wizard unverified; guest path; empty cart | High | P1 |
| COD | E2E COD not live-tested | High | P1 |
| Invoice | Totals; cross-user access; PDF ID workflow | High | P1 |
| Cross-cutting | UI/API drift; shared environment | High / Med | P1 / P2 |

---

## 1. Registration

### R-REG-01: Registration UI/API mismatch
| | |
|--|--|
| **Risk** | Route exists; form fields, validation, redirect unverified (REG-10). May not match `UserRequest`. |
| **Impact** | New users cannot register via UI; automation fails on unknown form structure. |
| **Class / Pri** | **High** / P2 |
| **UI** | Route observed; form/errors — **not verified** |
| **API** | `POST /users/register` — `201`, `409`, `400`, `403` documented |
| **Smoke** | Use seeded accounts; skip UI registration. |
| **Regression** | API: unique email → `201`; duplicate → `409`; password/DOB `422`. UI happy path + validation once form confirmed. |

### R-REG-02: Shared environment duplicate emails
| | |
|--|--|
| **Risk** | Public host; common test emails return `409`. |
| **Impact** | Flaky registration tests. |
| **Class / Pri** | **Medium** / P2 |
| **Smoke** | Seeded accounts only. |
| **Regression** | Unique email per run (timestamp suffix). |

---

## 2. Login

### R-LOG-01: Token expiry interrupts checkout
| | |
|--|--|
| **Risk** | `expires_in` example 120s; 4-step checkout may exceed TTL before `POST /invoices`. |
| **Impact** | Mid-checkout `401`; intermittent UI/API failures. |
| **Class / Pri** | **High** / P1 |
| **Smoke** | API: login → `GET /users/me`. UI: login with seeded customer. |
| **Regression** | Wait past `expires_in` → `401`; `GET /users/refresh` → new token; logout → reuse token `401`. |

### R-LOG-02: Post-login UI session unverified
| | |
|--|--|
| **Risk** | API login documented; UI session/header state is assumption (LOG-15). |
| **Impact** | Checkout step 2 and account pages may not reflect logged-in state. |
| **Class / Pri** | **High** / P1 |
| **Smoke** | API auth for purchase path; UI session check after manual validation. |
| **Regression** | UI: login → verify header/session → navigate to checkout step 2. |

### R-LOG-03: Forgot-password resets to `welcome02`
| | |
|--|--|
| **Risk** | `POST /users/forgot-password` sets password to `welcome02` per OpenAPI (LOG-12). |
| **Impact** | Breaks seeded credentials (`welcome01`); shared-env test instability. |
| **Class / Pri** | **Medium** / P2 |
| **Smoke** | Do not run forgot-password on shared seeded accounts. |
| **Regression** | API forgot-password on disposable account; verify login with `welcome02`; restore or use unique user. |

### R-LOG-04: Cloudflare blocks UI automation
| | |
|--|--|
| **Risk** | Challenge observed on `/account`; may affect other routes. |
| **Impact** | Playwright flakiness; false CI failures. |
| **Class / Pri** | **Medium** / P2 |
| **Smoke** | API auth primary; UI login only after manual pass. |
| **Regression** | Document skip/retry policy; separate API vs UI job in CI. |

---

## 3. Product Search / Browse

### R-PSB-01: UI filters may not match API
| | |
|--|--|
| **Risk** | Filters observed in UI; sync with `by_brand`, `by_category`, `between`, `sort` is assumption. |
| **Impact** | Wrong catalog results; UI/API suites disagree. |
| **Class / Pri** | **High** / P1 |
| **Smoke** | UI: homepage grid. API: `GET /products?page=1` (9 items, total 50). |
| **Regression** | Per filter: compare UI product list to equivalent API query (sort, brand, category, price, search). |

### R-PSB-02: Parent category shows no products
| | |
|--|--|
| **Risk** | `/category/hand-tools` observed empty (PSB-12); aggregation behavior unconfirmed. |
| **Impact** | Broken browse journey via parent categories. |
| **Class / Pri** | **High** / P2 |
| **Smoke** | Exclude. |
| **Regression** | Parent vs subcategory (e.g. `pliers`); log defect if parent should list children. |

### R-PSB-03: Eco-friendly filter → API mapping unknown
| | |
|--|--|
| **Risk** | UI toggle observed; no documented `is_eco_friendly` query param on `GET /products`. |
| **Impact** | Sustainability filter untestable via API alone. |
| **Class / Pri** | **Medium** / P2 |
| **Regression** | Toggle on → list ⊆ API products where `is_eco_friendly: true`. |

---

## 4. Product Details

### R-PD-01: Detail page + add-to-cart unverified
| | |
|--|--|
| **Risk** | Route + related products observed; name, price, stock, add-to-cart are assumptions. |
| **Impact** | Blocks UI purchase entry point. |
| **Class / Pri** | **High** / P1 |
| **Smoke** | API: `GET /products/{id}`. UI: product page after manual validation. |
| **Regression** | UI fields match API; add-to-cart; related navigation; `404` invalid ID. |

### R-PD-02: Out-of-stock add-to-cart unknown
| | |
|--|--|
| **Risk** | Long Nose Pliers `in_stock: false`; block/warn behavior unverified. |
| **Impact** | Unavailable items reach checkout/invoice. |
| **Class / Pri** | **High** / P2 |
| **Smoke** | Exclude until UI validated. |
| **Regression** | API + UI add out-of-stock product; expect block or warning. |

### R-PD-03: Thor Hammer one-per-customer rule
| | |
|--|--|
| **Risk** | Description states one per customer; enforcement unverified. |
| **Impact** | Second order/cart add may succeed incorrectly or fail opaquely. |
| **Class / Pri** | **High** / P2 |
| **Regression** | Same customer: second Thor Hammer add or checkout → verify block or error. |

---

## 5. Cart

### R-CRT-01: Cart UI unverified
| | |
|--|--|
| **Risk** | `/cart` route exists; line items, qty, totals, proceed — assumptions. |
| **Impact** | Users cannot review order before checkout step 1. |
| **Class / Pri** | **High** / P1 |
| **Smoke** | API: create cart → add item → `GET /carts/{id}`. |
| **Regression** | UI: update qty, remove item, empty state, proceed to checkout. |

### R-CRT-02: Cart persistence unknown
| | |
|--|--|
| **Risk** | Client-side cart ID storage unverified (CRT-12). |
| **Impact** | Cart lost on refresh; flaky UI tests. |
| **Class / Pri** | **High** / P1 |
| **Smoke** | API lifecycle only. |
| **Regression** | UI: add → refresh → cart retained; new context behavior. |

### R-CRT-03: `cart_id` reuse after checkout
| | |
|--|--|
| **Risk** | Cart cleared vs reusable after invoice — assumption. |
| **Impact** | Duplicate orders or checkout errors on repeat purchase. |
| **Class / Pri** | **High** / P2 |
| **Regression** | Complete checkout → retry same `cart_id` → expect error; verify new cart required. |

### R-CRT-04: Cart delete requires auth
| | |
|--|--|
| **Risk** | `401`/`409` on delete cart/item; add may not require auth — inconsistent model. |
| **Impact** | Security gap or unexpected API failures in automation. |
| **Class / Pri** | **Medium** / P2 |
| **Regression** | `DELETE` cart/item without token → `401`; with token → `204`. |

---

## 6. Checkout

### R-CHK-01: Checkout UI wizard unverified
| | |
|--|--|
| **Risk** | 4 steps observed; billing, postcode, payment UI — assumptions. |
| **Impact** | Core revenue path untested on UI despite API support. |
| **Class / Pri** | **High** / P1 |
| **Smoke** | API path (see smoke table). UI after manual validation. |
| **Regression** | Full UI checkout (COD); billing `422`; postcode `422`/`502`. |

### R-CHK-02: Guest checkout path
| | |
|--|--|
| **Risk** | `POST /invoices/guest` documented; UI guest path assumption. |
| **Impact** | Guest purchasers blocked if UI path missing. |
| **Class / Pri** | **High** / P1 |
| **Smoke** | API: `POST /invoices/guest` + guest fields + COD. |
| **Regression** | UI guest E2E; missing guest fields → `422`. |

### R-CHK-03: Empty cart at checkout
| | |
|--|--|
| **Risk** | Empty cart blocking behavior unverified (CHK-10). |
| **Impact** | Invalid invoice or broken wizard. |
| **Class / Pri** | **High** / P2 |
| **Regression** | UI/API checkout with empty cart → blocked or `422`. |

### R-CHK-04: Non-COD payment methods untested
| | |
|--|--|
| **Risk** | `credit-card`, `bank-transfer`, `buy-now-pay-later`, `gift-card` have documented `payment_details`; only COD in smoke. |
| **Impact** | Four payment paths may fail silently in production. |
| **Class / Pri** | **High** / P2 |
| **Regression** | API: `POST /payment/check` + invoice per method; invalid details → failure. |

### R-CHK-05: Payment check runtime behavior
| | |
|--|--|
| **Risk** | Schema documented; UI timing and failure-blocking unverified. |
| **Impact** | Invalid payments may reach invoice. |
| **Class / Pri** | **Medium** / P2 |
| **Smoke** | API: `POST /payment/check` COD + `{}`. |
| **Regression** | Invalid payment details → check fails; invoice not created. |

---

## 7. Cash on Delivery (COD)

### R-COD-01: E2E COD not live-tested
| | |
|--|--|
| **Risk** | Schema documented; UI option, payment check, invoice creation — assumptions. |
| **Impact** | No confirmed working purchase path. |
| **Class / Pri** | **High** / P1 |
| **Smoke** | API: auth → cart → payment check COD → `POST /invoices`. |
| **Regression** | UI COD (auth + guest); multi-item cart; line items match invoice. |

---

## 8. Invoice

### R-INV-01: Totals and line-item accuracy
| | |
|--|--|
| **Risk** | `subtotal`, `total`, discounts on response; calculation unverified. |
| **Impact** | Incorrect charges. |
| **Class / Pri** | **High** / P1 |
| **Smoke** | `invoicelines` count = cart items; `total` > 0. |
| **Regression** | `unit_price × quantity`; discounts; multi-item cart. |

### R-INV-02: Cross-user invoice access
| | |
|--|--|
| **Risk** | User sees own invoices; cross-user `GET /invoices/{id}` enforcement unverified. |
| **Impact** | **Security** — customer A reads customer B orders. |
| **Class / Pri** | **High** / P1 |
| **Smoke** | API: customer A → `GET /invoices` (own only). |
| **Regression** | Customer A token + customer B `invoiceId` → `401` or `404`. Admin → all invoices. |

### R-INV-03: PDF workflow and ID confusion
| | |
|--|--|
| **Risk** | Download uses `invoice_number`; get uses `invoiceId`. Async poll required. `/account` Cloudflare observed. |
| **Impact** | PDF tests fail; order history UI blocked. |
| **Class / Pri** | **High** / P1 |
| **Smoke** | `GET /invoices` after order; skip PDF in smoke. |
| **Regression** | Poll status → `COMPLETED`; download with `invoice_number` not `invoiceId`; download before `COMPLETED` behavior. |

### R-INV-04: Order confirmation UI
| | |
|--|--|
| **Risk** | Post-checkout confirmation with invoice number unverified (INV-14). |
| **Impact** | User unaware order succeeded. |
| **Class / Pri** | **Medium** / P2 |
| **Regression** | UI: after checkout, confirmation shows invoice number and total. |

---

## Cross-Cutting

### R-X-01: UI vs API contract drift
| | |
|--|--|
| **Risk** | API-first app; UI may not mirror API. Large UI assumption gap on purchase path. |
| **Impact** | Green API suite + broken UI (or reverse). |
| **Class / Pri** | **High** / P1 |
| **Smoke** | API purchase smoke + minimal UI (homepage, login). |
| **Regression** | Network-tab: each UI action maps to expected API call. |

### R-X-02: Shared environment mutability
| | |
|--|--|
| **Risk** | Public host; data changed by other testers. |
| **Impact** | Non-deterministic results; Thor Hammer rule pre-triggered. |
| **Class / Pri** | **Medium** / P2 |
| **Smoke** | Fresh cart per run; seeded accounts. |
| **Regression** | Unique emails; document stable product IDs. |

### R-X-03: Full UI purchase path unvalidated
| | |
|--|--|
| **Risk** | Browse → detail → cart → checkout → confirmation never verified end-to-end on UI. |
| **Impact** | Assessment UI automation scope blocked until manual pass. |
| **Class / Pri** | **High** / P1 |
| **Smoke** | Deferred. |
| **Regression** | Single UI E2E: browse → add → cart → checkout (COD) → confirmation. |

---

## Smoke Suite

| # | Test | Layer | Risks |
|---|------|-------|-------|
| 1 | Homepage product grid | UI | R-PSB-01 |
| 2 | `GET /products?page=1` | API | R-PSB-01 |
| 3 | `POST /users/login` → token | API | R-LOG-01 |
| 4 | `GET /users/me` | API | R-LOG-01, R-LOG-02 |
| 5 | Create cart → add item → `GET` cart | API | R-CRT-01 |
| 6 | `POST /payment/check` COD `{}` | API | R-COD-01, R-CHK-05 |
| 7 | `POST /invoices` COD + billing + `cart_id` | API | R-COD-01, R-INV-01 |
| 8 | `POST /invoices/guest` + guest fields + COD | API | R-CHK-02, R-COD-01 |
| 9 | `GET /invoices` — own data only | API | R-INV-02 |
| 10 | Customer A → `GET /invoices/{B_id}` → `401`/`404` | API | R-INV-02 |

**Defer until UI validated:** registration UI, detail add-to-cart, cart page, checkout wizard, `/account`, out-of-stock (R-PD-02).

---

## Regression Suite (priority areas)

| Area | Tests | Risks |
|------|-------|-------|
| Auth | Invalid login, token expiry/refresh, logout, forgot-password (disposable user) | R-LOG-01, R-LOG-03 |
| Catalog | UI/API filter cross-check, parent vs subcategory, eco toggle, search | R-PSB-01–03 |
| Product | Out-of-stock, Thor Hammer limit, detail UI | R-PD-02, R-PD-03 |
| Cart | Qty update, remove, persistence, post-checkout `cart_id`, delete auth | R-CRT-01–04 |
| Checkout | UI auth + guest E2E, empty cart, all 5 payment methods (API), postcode `502` | R-CHK-01–05 |
| Invoice | Totals math, PDF poll/download, confirmation UI, admin list | R-INV-01, R-INV-03, R-INV-04 |
| E2E UI | Full browse → checkout → confirmation | R-X-03 |

---

## Priority Actions

| # | Action | Risks |
|---|--------|-------|
| 1 | Run API smoke (table above) including guest + cross-user negative | R-COD-01, R-CHK-02, R-INV-02 |
| 2 | Manually validate UI purchase path | R-PD-01, R-CRT-01, R-CHK-01, R-X-03 |
| 3 | Cross-check UI filters vs API | R-PSB-01 |
| 4 | Test out-of-stock + Thor Hammer | R-PD-02, R-PD-03 |
| 5 | Document token TTL vs checkout timing | R-LOG-01 |
| 6 | Cloudflare strategy for `/account` | R-LOG-04, R-INV-03 |

---

*Version 1.1 | 2026-08-12 | Source: requirements/requirement-analysis.md v1.2*
