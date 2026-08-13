# Exploratory Testing Notes — Practice Software Testing Toolshop

**Application:** https://practicesoftwaretesting.com/  
**Session date:** 2026-08-13  
**Method:** Live browser exploration (Playwright-driven, unscripted scenarios)  
**Scope:** Login, search, cart, checkout, invoice, navigation, error handling, boundary cases

## Scenarios Not Re-tested During This Session

These flows were not re-tested in this exploratory session because they have manual cases or automated coverage. Coverage does not imply that the latest automated run passed.

| Area | Automated coverage |
|------|-------------------|
| Valid customer login | TC-002 UI test (latest credential-configured run did not reach authenticated navigation) |
| Invalid credentials / duplicate registration | TC-003 (manual) |
| Search → sort → add in-stock product (happy path) | TC-004 UI test (latest run did not render product cards) |
| Cart quantity update, remove, empty-cart checkout block | TC-005 UI test (latest run did not render cart badge) |
| Authenticated COD checkout through invoice | TC-006 UI test (latest run did not render authenticated navigation) |
| Guest checkout | TC-007 (manual) |
| Out-of-stock + Thor Hammer restriction | TC-008 (manual) |
| API register/login/products/cart/invoice/unauthorized | API-001–API-008; latest run: 5 passed, 3 registration-dependent tests failed |

---

## Login

| # | Observation |
|---|-------------|
| L-1 | Submitting `not-an-email` with password `short` on `/auth/login` keeps the user on the login page; validation text referencing **Email** appears. |
| L-2 | Submitting blank email and password fields keeps the user on `/auth/login` with no navigation away. |
| L-3 | A **Forgot password** link is present on the login page and navigates to `/auth/forgot-password`. |
| L-4 | `/auth/register` is reachable directly. On load, a `[data-test="password"]` field was **not** visible (other registration fields may load progressively or require interaction). |
| L-5 | `/account` while logged out renders a login form (email/password, Google sign-in option, registration link) rather than order history. |

---

## Search

| # | Observation |
|---|-------------|
| S-1 | Submitting an **empty** search does not display a `Searched for:` header; the catalog remains browsable. |
| S-2 | Searching for `@@@@` displays `0 products found for '@@@@'`. |
| S-3 | Searching for `Pliers` shows heading `Searched for: Pliers`. On page 1 during this session, all visible product names contained "Pliers" (`$9.17`, `$12.01`, `$14.15`, `$14.24`). |
| S-4 | Selecting sort **Price (Low - High)** after the Pliers search refreshed page-1 prices to the ascending sequence above. |
| S-5 | Searching for `Long Nose Pliers` returns 3 cards; the product is marked out of stock in the grid. |

---

## Cart

| # | Observation |
|---|-------------|
| C-1 | Adding **Combination Pliers** from a product detail page updates the nav `cart-quantity` badge to `1`. |
| C-2 | Navigating directly to `/cart` after add does **not** list "Combination Pliers" in the page body; no cart table is rendered. |
| C-3 | Clicking the nav cart icon was unreliable in one session (click timed out); direct `/cart` navigation consistently loaded the shell without line items. |

---

## Checkout

| # | Observation |
|---|-------------|
| CH-1 | `/checkout` loads at the expected URL. |
| CH-2 | Checkout-related wizard text (billing / payment / sign-in / place-order wording) is present on the page. |
| CH-3 | After adding Combination Pliers (nav badge `1`), the checkout page body does **not** list the added product name. |

---

## Invoice / Order History

| # | Observation |
|---|-------------|
| I-1 | `/account` while logged out shows login UI, not invoice or order-history content. |
| I-2 | No Cloudflare or human-verification interstitial was observed on `/account` during this session (contrast with earlier manual analysis noting possible blocking). |

---

## Navigation

| # | Observation |
|---|-------------|
| N-1 | Homepage title: `Practice Software Testing - Toolshop - v5.0`. Footer includes build metadata (`Built 2026-08-08`). |
| N-2 | Top menu items observed: **Home**, **Categories** (Hand Tools, Power Tools, Other, Special Tools, Rentals), **Contact**, **Sign in**. |
| N-3 | `/contact` loads successfully. |
| N-4 | **Language selector** (`language-select`) was not visible on the homepage during exploration. |
| N-5 | **Pagination next** control was not visible on the homepage catalog during exploration (may depend on result count or viewport). |

---

## Error Handling

| # | Observation |
|---|-------------|
| E-1 | `/product/not-a-real-id` returns HTTP **200**; the page does not show obvious "not found" or 404 messaging. |
| E-2 | `/does-not-exist` resolves to the same path and renders the standard site chrome (Home, Categories, Contact, Sign in) without a dedicated error page. |
| E-3 | Stale product ID `01KZWH0ET8BCGX1X334X9235F5` loads without a product heading; out-of-stock label absent; **Add to cart** disabled. |

---

## Boundary Cases

| # | Observation |
|---|-------------|
| B-1 | **Long Nose Pliers** detail page (`/product/01KZWMEAMKWA29B4XEBJ75CTCV`) shows an out-of-stock label; **Add to cart** is disabled. |
| B-2 | First in-stock product detail page visited had **no quantity spinbutton**; quantity appears fixed at add time. |
| B-3 | Zero-result search (`@@@@`) is handled with an explicit `0 products found` message rather than an error state. |

---

## Defects / Anomalies Worth Follow-up

| ID | Area | Observation | Severity (tentative) |
|----|------|-------------|----------------------|
| EXP-01 | Cart | Nav cart badge increments after add, but `/cart` renders no line items or table | High |
| EXP-02 | Checkout | Checkout wizard shell loads but added product is not shown in page body | High |
| EXP-03 | Routing | Invalid product slug returns HTTP 200 with no clear not-found UX | Medium |
| EXP-04 | Routing | Unknown app route renders homepage-like chrome without error feedback | Low |

---

## Session Notes

- Exploration used guest sessions only. Authentication-dependent invoice/order-history UI was not observed during the session; later credential-configured UI runs still did not reach authenticated navigation.
- Search relevance for `Pliers` behaved consistently on page 1 in this session. A later automated regression run reproduced the relevance defect with Bolt Cutters, Claw Hammer with Shock Reduction Grip, Hammer, Claw Hammer, and Thor Hammer on page 1.
- Findings are limited to behavior directly observed; no expected-vs-actual assertions were applied beyond noting what rendered on screen.
