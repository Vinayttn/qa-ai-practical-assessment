# Requirement Analysis — Toolshop Ecommerce Flows

## Document Purpose

Requirement and acceptance-criteria analysis for **Practice Software Testing Toolshop (v5.0)**, derived from `requirements/application-overview.md`, OpenAPI v5.0.0, and project documentation.

**AUT:** [https://practicesoftwaretesting.com/](https://practicesoftwaretesting.com/)  
**API:** [https://api.practicesoftwaretesting.com](https://api.practicesoftwaretesting.com)

No automation code is included. Acceptance criteria are limited to documented or observed evidence. Unverified items are marked as assumptions.

---

## Evidence Tags

| Tag | Meaning |
|-----|---------|
| **Documented** | OpenAPI v5.0.0 or official project documentation |
| **Observed** | Confirmed during UI inspection or live API review |
| **Assumption** | Inferred; requires hands-on validation before treating as confirmed |

---

## Scope

| # | Feature |
|---|---------|
| 1 | Registration |
| 2 | Login |
| 3 | Product search / browse |
| 4 | Product details |
| 5 | Cart |
| 6 | Checkout |
| 7 | Cash on Delivery (COD) |
| 8 | Invoice |

---

## 1. Registration

### Requirement

Allow a new customer to create an account through the registration UI (`/auth/register`) and/or `POST /users/register`. **(Documented / Observed)**

### Acceptance Criteria

| ID | Criterion | Source |
|----|-----------|--------|
| REG-01 | Registration page accessible at `/auth/register` | Observed |
| REG-02 | API requires `first_name`, `last_name`, `email`, `password` | Documented |
| REG-03 | API accepts optional `address`, `phone`, `dob` | Documented |
| REG-04 | Password: min 8 chars; uppercase, lowercase, number, symbol | Documented |
| REG-05 | `dob` (if provided): age between 18 and 75 years | Documented |
| REG-06 | Field limits: `first_name` ≤40, `last_name` ≤20, `email` ≤256 | Documented |
| REG-07 | Success returns HTTP `201` with `UserResponse` | Documented |
| REG-08 | Duplicate email returns HTTP `409` | Documented |
| REG-09 | Login page links to registration | Observed |
| REG-10 | UI form fields and validation messages match API rules | **Assumption** |

### Positive Flow

1. User opens `/auth/register` **(Observed — route exists)**
2. User enters valid required fields **(Assumption — exact UI fields not fully inspected)**
3. User submits form
4. `POST /users/register` returns `201` **(Documented)**
5. User can log in with new credentials **(Assumption)**

### Negative Flow

| Scenario | Expected (per documentation) | Source |
|----------|------------------------------|--------|
| Duplicate email | HTTP `409` | Documented |
| Password fails complexity rules | HTTP `422` | **Assumption** (rule documented; not live-tested) |
| Invalid DOB (under 18 / over 75) | Validation failure | **Assumption** |
| Missing required fields | HTTP `422` or `400` | Documented (`400` on register) |
| Field exceeds max length | Validation failure | Documented limits; response **Assumption** |
| Registration rejected | HTTP `403` | Documented |

### Edge Cases

| Case | Notes | Source |
|------|-------|--------|
| Password at minimum length (8 chars, all classes) | Boundary | Documented rule; behavior **Assumption** |
| DOB exactly at 18 or 75 year boundary | Boundary | Documented rule; behavior **Assumption** |
| Registration with full optional address block | Extended profile | Documented |
| Reuse email on shared hosted environment | `409` expected | Documented |

### UI / API Coverage

| Layer | Coverage |
|-------|----------|
| **UI** | Route `/auth/register` exists **(Observed)**; form fields, inline errors, success redirect **(Assumption)** |
| **API** | `POST /users/register` — `201`, `409`, `400`, `403`, `UserResponse` **(Documented)**; `422` on invalid payload **(Assumption)** |

### Risks

- UI form may not expose all `UserRequest` fields — UI/API mismatch **(Medium)**
- Shared environment causes duplicate-email conflicts **(Medium)**
- Registration UI not fully inspected — incomplete UI ACs **(High)**
- Cloudflare may block automated access on some routes **(Medium)**

---

## 2. Login

### Requirement

Allow registered users (customer or admin) to authenticate with email and password via `/auth/login` and/or `POST /users/login`, returning a Bearer token for protected API calls. Support forgot-password recovery. **(Documented / Observed)**

### Acceptance Criteria

| ID | Criterion | Source |
|----|-----------|--------|
| LOG-01 | Login page at `/auth/login` with Email and Password fields (required) | Observed |
| LOG-02 | "Sign in with Google" option displayed | Observed |
| LOG-03 | Links to register and forgot-password available | Observed |
| LOG-04 | `POST /users/login` accepts `email`, `password` | Documented |
| LOG-05 | Success returns `access_token`, `token_type` (Bearer), `expires_in` | Documented |
| LOG-06 | Protected endpoints require Bearer token (`apiAuth`) | Documented |
| LOG-07 | `GET /users/me` returns profile when authenticated | Documented |
| LOG-08 | `GET /users/logout` invalidates token | Documented |
| LOG-09 | `GET /users/refresh` returns refreshed token | Documented |
| LOG-10 | Seeded accounts exist (e.g. `customer@practicesoftwaretesting.com` / `welcome01`; `admin@practicesoftwaretesting.com` / `welcome01`) | Documented |
| LOG-11 | Forgot-password page at `/auth/forgot-password` | Observed |
| LOG-12 | `POST /users/forgot-password` resets password to `welcome02` (per OpenAPI description) | Documented |
| LOG-13 | Invalid credentials error response | **Assumption** |
| LOG-14 | Google OAuth completes successfully | **Assumption** |
| LOG-15 | Post-login UI session established | **Assumption** |

### Positive Flow

1. User opens `/auth/login` **(Observed)**
2. User enters valid email and password **(Observed — fields exist)**
3. User submits form
4. `POST /users/login` returns `200` with Bearer `access_token` **(Documented)**
5. User accesses authenticated features (checkout, invoices) **(Assumption)**

**Forgot-password alternate path:**

1. User opens `/auth/forgot-password` **(Observed)**
2. User submits registered email **(Assumption — form behavior)**
3. `POST /users/forgot-password` processes request **(Documented)**
4. Password reset to `welcome02` per API description **(Documented)**

### Negative Flow

| Scenario | Expected | Source |
|----------|----------|--------|
| Wrong password | Auth failure | **Assumption** |
| Unregistered email | Auth failure | **Assumption** |
| `GET /users/me` without token | HTTP `401` | Documented |
| `GET /users/me` with invalid or expired token | HTTP `401` | Documented / **Assumption** (expiry not live-tested) |
| Reuse token after `GET /users/logout` | HTTP `401` | **Assumption** |
| Disabled account (`enabled: false`) | Login blocked | **Assumption** (`enabled` field exists) |
| Forgot-password for unknown email | Response behavior | **Assumption** |

### Edge Cases

| Case | Notes | Source |
|------|-------|--------|
| Token expiry (`expires_in` example: 120s) | Short-lived tokens | Documented example; actual TTL **Assumption** |
| Login during checkout step 2 | Wizard includes "Sign in" | Observed |
| TOTP-enabled user login | `totp_enabled` on user | Documented field; flow **Assumption** |
| `failed_login_attempts` tracking | Lockout rules unknown | Documented field; enforcement **Assumption** |
| Token refresh via `GET /users/refresh` after `401` | Documented endpoint | **Assumption** (not live-tested) |

### UI / API Coverage

| Layer | Coverage |
|-------|----------|
| **UI** | Login form, Google button, register/forgot links **(Observed)**; `/auth/forgot-password` **(Observed)**; error messages, logout, session state **(Assumption)** |
| **API** | `POST /users/login`, `GET /users/me`, `GET /users/logout`, `GET /users/refresh`, `POST /users/forgot-password` **(Documented)**; invalid credential response **(Assumption)** |

### Risks

- Short token expiry may interrupt checkout **(High)**
- Google OAuth not verified **(Medium)**
- Cloudflare may block automated login on some routes **(Medium)**
- Forgot-password side effect (`welcome02`) is a known test-data concern **(Medium)**

---

## 3. Product Search / Browse

### Requirement

Allow guests and authenticated users to browse the product catalog, apply sort/filter controls, and search products by keyword. **(Documented / Observed)**

### Acceptance Criteria

| ID | Criterion | Source |
|----|-----------|--------|
| PSB-01 | Homepage displays product grid (e.g., Combination Pliers, Thor Hammer) | Observed |
| PSB-02 | API pagination: 9 per page, 50 total, 6 pages | Observed |
| PSB-03 | Sort: Name A–Z/Z–A, Price High–Low/Low–High, CO₂ A–E/E–A | Observed |
| PSB-04 | Price range slider 0–1100 | Observed |
| PSB-05 | Category filter: Hand Tools, Power Tools, Other + subcategories | Observed |
| PSB-06 | Brand filter: ForgeFlex Tools, MightyCraft Hardware | Observed |
| PSB-07 | "Show only eco-friendly products" toggle | Observed |
| PSB-08 | Search box with clear (X) control on homepage and category pages | Observed |
| PSB-09 | `GET /products/search?q=` searches `name` column (`q` required) | Documented |
| PSB-10 | `GET /products` supports `by_brand`, `by_category`, `between`, `sort`, `page`, `is_rental` | Documented |
| PSB-11 | Category pages at `/category/{slug}` | Observed |
| PSB-12 | Parent category `/category/hand-tools` shows "no products found" | Observed |
| PSB-13 | UI filter updates product list correctly | **Assumption** |
| PSB-14 | Pagination controls in UI | **Assumption** |
| PSB-15 | Whether parent categories should aggregate child products | **Assumption** (empty state observed; expected behavior unconfirmed) |

### Positive Flow

1. User lands on homepage with product grid **(Observed)**
2. User applies sort, price, category, brand, or eco filter **(Observed — controls exist)**
3. User enters search term (e.g., "Hammer") **(Observed — search box exists)**
4. Matching products displayed **(Assumption)**
5. User navigates to `/product/{productId}` **(Observed — route exists)**

### Negative Flow

| Scenario | Expected | Source |
|----------|----------|--------|
| Filter with no matches | Empty list / "no products found" | Observed on `/category/hand-tools` |
| Invalid category ID (API) | HTTP `404` | Documented |
| Search with no matches | Empty results | **Assumption** |
| Search API without required `q` | Error response | Documented (`q` required) |
| Page beyond `last_page` | Empty or error | **Assumption** |
| Invalid `by_brand` / `by_category` ID (API) | HTTP `404` | Documented |

### Edge Cases

| Case | Notes | Source |
|------|-------|--------|
| Combined filters (category + brand + eco) | Multi-filter | **Assumption** |
| Price range at 0 and 1100 boundaries | Slider limits | Observed |
| Parent category empty vs subcategory with products | `/category/hand-tools` empty | Observed; subcategory behavior **Assumption** |
| `is_rental` API filter | Documented query param | Documented; UI mapping **Assumption** |
| Last page (page 6 of 6) | 50 products, 9/page | Observed |

### UI / API Coverage

| Layer | Coverage |
|-------|----------|
| **UI** | Product grid, 6 sort options, price slider, category/brand/eco filters, search box **(Observed)**; pagination, filter sync, clear (X) action **(Assumption)** |
| **API** | `GET /products`, `GET /products/search`, `GET /categories/tree`, `GET /brands` **(Documented/Observed)**; `QUERY /products`, `QUERY /products/search` **(Documented)** |

### Risks

- UI filter results may not match API query params **(High)**
- Parent category empty state — defect vs expected behavior unconfirmed **(Medium)**
- Search matches `name` only — user expectation mismatch **(Medium)**
- Eco-friendly UI filter → API mapping unknown **(Medium)**

---

## 4. Product Details

### Requirement

Display detailed information for a single product at `/product/{productId}` and show related products. **(Documented / Observed)**

### Acceptance Criteria

| ID | Criterion | Source |
|----|-----------|--------|
| PD-01 | Detail page at `/product/{productId}` (ULID-format IDs, e.g. `01KZTPMT50J1BJ7EH2TDR0V5HD`) | Observed |
| PD-02 | "Related products" section displayed | Observed |
| PD-03 | `GET /products/{productId}` returns `ProductResponse` | Documented |
| PD-04 | `GET /products/{productId}/related` returns related products | Documented |
| PD-05 | Attributes: `name`, `description`, `price`, `in_stock`, `co2_rating`, `is_eco_friendly`, `is_location_offer`, `is_rental`, `brand`, `category`, `product_image` | Documented / Observed |
| PD-06 | `GET /products/{productId}/specs` returns specifications | Documented |
| PD-07 | Invalid product ID returns HTTP `404` | Documented |
| PD-08 | UI shows name, price, description, image, stock status | **Assumption** (JS-rendered; not fully captured) |
| PD-09 | Add-to-cart control on detail page | **Assumption** |
| PD-10 | Thor Hammer: description states one-per-customer limit | Observed text; enforcement **Assumption** |

### Positive Flow

1. User opens product from catalog or direct URL **(Assumption / Observed route)**
2. `/product/{productId}` loads product data **(Observed — route works)**
3. Related products section renders **(Observed)**
4. User adds product to cart from detail page **(Assumption)**

### Negative Flow

| Scenario | Expected | Source |
|----------|----------|--------|
| Non-existent product ID | HTTP `404` (API); error in UI | Documented API; UI **Assumption** |
| Out-of-stock product (Long Nose Pliers, `in_stock: false`) | Page loads; add-to-cart blocked or warned | Observed data; behavior **Assumption** |

### Edge Cases

| Case | Notes | Source |
|------|-------|--------|
| `is_location_offer: true` (e.g., Bolt Cutters) | Display/behavior | Observed data; UX **Assumption** |
| `is_eco_friendly: true` — eco badge | UI indicator | **Assumption** |
| Thor Hammer one-per-customer enforcement | Description text only | Observed; enforcement **Assumption** |
| Navigate to related product from detail page | UI navigation | **Assumption** |

### UI / API Coverage

| Layer | Coverage |
|-------|----------|
| **UI** | Route and related-products section **(Observed)**; name, price, image, stock, specs display, add-to-cart **(Assumption)** |
| **API** | `GET /products/{productId}`, `/related`, `/specs`; `404` on invalid ID **(Documented)** |

### Risks

- Detail page content not fully verified — blocks purchase flow **(High)**
- Out-of-stock add-to-cart behavior unknown **(High)**
- Thor Hammer purchase limit enforcement unknown **(Medium)**

---

## 5. Cart

### Requirement

Allow users to create a cart, add products, update quantities, and remove items before checkout. **(Documented / Observed)**

### Acceptance Criteria

| ID | Criterion | Source |
|----|-----------|--------|
| CRT-01 | `POST /carts` creates cart; returns `id` | Documented |
| CRT-02 | `POST /carts/{id}` adds item (`product_id`, `quantity` required) | Documented |
| CRT-03 | Add/update returns `result: "item added or updated"` | Documented |
| CRT-04 | `GET /carts/{cartId}` retrieves cart | Documented |
| CRT-05 | `PUT /carts/{cartId}/product/quantity` updates quantity | Documented |
| CRT-06 | `DELETE /carts/{cartId}/product/{productId}` removes item (`204`) | Documented |
| CRT-07 | `DELETE /carts/{cartId}` deletes cart (`204`; `401`, `409` documented) | Documented |
| CRT-08 | Cart route `/cart` exists | Observed |
| CRT-09 | UI shows line items, quantities, totals | **Assumption** |
| CRT-10 | Non-existent `product_id` returns HTTP `404` | Documented |
| CRT-11 | Out-of-stock add blocked or warned | **Assumption** |
| CRT-12 | Cart ID persisted client-side between sessions | **Assumption** |

### Positive Flow

1. User adds product — `POST /carts` then `POST /carts/{id}` **(Documented)**
2. User opens `/cart` to review **(Observed — route exists)**
3. User updates quantity via `PUT /carts/{cartId}/product/quantity` **(Documented)**
4. User removes item via `DELETE /carts/{cartId}/product/{productId}` **(Documented)**
5. User proceeds to checkout **(Assumption)**

### Negative Flow

| Scenario | Expected | Source |
|----------|----------|--------|
| Add non-existent product | HTTP `404` | Documented |
| Add to non-existent cart | HTTP `404` | Documented |
| Missing `product_id` or `quantity` on add | HTTP `422` | Documented |
| Update/remove product not in cart | HTTP `404` | Documented |
| Remove product without auth | HTTP `401` | Documented |
| Delete entire cart without auth | HTTP `401` | Documented |
| Delete entire cart — conflict | HTTP `409` | Documented |
| Add out-of-stock product | Blocked or warned | **Assumption** |
| Quantity 0 or negative | Validation error | **Assumption** |

### Edge Cases

| Case | Notes | Source |
|------|-------|--------|
| Re-add same product — quantity updated | Per API response message | Documented |
| Remove last item — empty cart state | UI message | **Assumption** |
| Cart state after successful checkout | Cleared or reused | **Assumption** |
| Thor Hammer second add (one-per-customer) | Description rule | Observed text; enforcement **Assumption** |

### UI / API Coverage

| Layer | Coverage |
|-------|----------|
| **UI** | `/cart` route **(Observed)**; line items, qty controls, remove, totals, proceed button **(Assumption)** |
| **API** | `POST /carts`, `POST /carts/{id}`, `GET`, `PUT` quantity, `DELETE` item/cart; `404`, `401`, `409`, `422` **(Documented)** |

### Risks

- Cart UI not verified **(High)**
- Cart persistence mechanism unknown **(High)**
- Out-of-stock and Thor Hammer rules untested **(Medium–High)**
- Auth required on some delete ops but not others **(Medium)**
- Shared environment cart/data mutability **(Medium)**

---

## 6. Checkout

### Requirement

Guide users through a 4-step checkout (Cart → Sign in → Billing Address → Payment) and create an invoice on success. Support authenticated and guest checkout. **(Documented / Observed)**

### Acceptance Criteria

| ID | Criterion | Source |
|----|-----------|--------|
| CHK-01 | Checkout at `/checkout` with steps: Cart, Sign in, Billing Address, Payment | Observed |
| CHK-02 | Invoice requires: `billing_street`, `billing_city`, `billing_state`, `billing_country`, `billing_postal_code`, `payment_method`, `payment_details`, `cart_id` | Documented |
| CHK-03 | Payment methods: `bank-transfer`, `cash-on-delivery`, `credit-card`, `buy-now-pay-later`, `gift-card` | Documented |
| CHK-04 | `payment_details` shape varies by method (card, bank, gift card, BNPL fields; COD empty object) | Documented |
| CHK-05 | `GET /postcode-lookup?country=&postcode=` returns address (`house_number` optional) | Documented |
| CHK-06 | Authenticated checkout: `POST /invoices` (Bearer token required) | Documented |
| CHK-07 | Guest checkout: `POST /invoices/guest` with `guest_email`, `guest_first_name`, `guest_last_name` | Documented |
| CHK-08 | `POST /payment/check` validates payment (schema documented; UI invocation **Assumption**) | Documented |
| CHK-09 | Billing form fields match API schema | **Assumption** |
| CHK-10 | Empty cart blocks checkout | **Assumption** |
| CHK-11 | Order confirmation shown after success | **Assumption** |

### Positive Flow (Authenticated)

1. User has items in cart **(Documented dependency)**
2. User opens `/checkout` **(Observed)**
3. Step 1 — review cart **(Observed step)**
4. Step 2 — sign in **(Observed step)**
5. Step 3 — enter billing address; optionally use postcode lookup **(Documented / Assumption)**
6. Step 4 — select payment method and method-specific `payment_details` **(Documented)**
7. `POST /payment/check` validates payment **(Documented schema; timing **Assumption**)**
8. `POST /invoices` creates order **(Documented)**
9. Confirmation displayed **(Assumption)**

### Positive Flow (Guest)

1. User has items in cart **(Documented dependency)**
2. User completes checkout steps without logging in **(Assumption — UI path)**
3. User provides `guest_email`, `guest_first_name`, `guest_last_name` **(Documented)**
4. `POST /invoices/guest` creates order **(Documented)**

### Negative Flow

| Scenario | Expected | Source |
|----------|----------|--------|
| Empty cart at checkout | Blocked / validation error | **Assumption** |
| Missing billing fields | HTTP `422` | Documented |
| Guest invoice missing guest name/email fields | HTTP `422` | **Assumption** |
| Invalid `payment_method` value | Validation failure | Documented enum |
| Invalid payment details for selected method | `POST /payment/check` failure | **Assumption** |
| Invalid postcode | HTTP `422` | Documented |
| Postcode lookup upstream failure | HTTP `502` | Documented |
| `POST /invoices` without token | HTTP `401` | Documented |
| Invalid `cart_id` | HTTP `404` | Documented |
| Re-use `cart_id` after invoice already created | Error or conflict | **Assumption** |

### Edge Cases

| Case | Notes | Source |
|------|-------|--------|
| Already logged in — skip sign-in step | Wizard behavior | **Assumption** |
| Token expires during checkout | Short `expires_in` | **Assumption** |
| Multi-item cart totals at checkout | Calculation | **Assumption** |

### UI / API Coverage

| Layer | Coverage |
|-------|----------|
| **UI** | 4-step wizard **(Observed)**; billing forms, postcode lookup, payment method selection and per-method fields **(Assumption)** |
| **API** | `POST /invoices`, `POST /invoices/guest`, `POST /payment/check`, `GET /postcode-lookup` **(Documented)** |

### Risks

- Multi-step wizard + auth — high complexity **(High)**
- Guest vs authenticated paths both need coverage **(High)**
- Checkout UI forms not verified **(High)**
- Token expiry mid-checkout **(Medium–High)**
- Cloudflare may block automated checkout/account routes **(Medium)**

---

## 7. Cash on Delivery (COD)

### Requirement

Support `cash-on-delivery` as a payment method with an empty `payment_details` object during checkout. **(Documented)**

### Acceptance Criteria

| ID | Criterion | Source |
|----|-----------|--------|
| COD-01 | `payment_method: "cash-on-delivery"` is valid enum value | Documented |
| COD-02 | `payment_details` for COD is empty object (`CashOnDeliveryDetails`) | Documented |
| COD-03 | `POST /payment/check` schema accepts COD with empty `payment_details` | Documented |
| COD-04 | Invoice created with COD via `POST /invoices` or `POST /invoices/guest` | **Assumption** (not live-tested) |
| COD-05 | COD option visible in checkout payment step | **Assumption** |
| COD-06 | No extra payment fields required in UI for COD | **Assumption** (inferred from empty API object) |

### Positive Flow

1. User completes cart and billing steps **(Documented dependency)**
2. User selects Cash on Delivery **(Assumption)**
3. No additional payment fields shown **(Assumption)**
4. `POST /payment/check` with `cash-on-delivery` and `{}` **(Assumption — live behavior)**
5. `POST /invoices` or `POST /invoices/guest` with COD creates invoice **(Assumption)**
6. Order confirmation displayed **(Assumption)**

### Negative Flow

| Scenario | Expected | Source |
|----------|----------|--------|
| COD with empty cart | Checkout blocked | **Assumption** |
| `POST /payment/check` failure | Checkout blocked | **Assumption** |
| COD with non-empty `payment_details` | Validation behavior | **Assumption** |

### Edge Cases

| Case | Notes | Source |
|------|-------|--------|
| COD guest checkout | `POST /invoices/guest` with COD | Documented API; **Assumption** end-to-end |
| COD with invoice discounts | `additional_discount_percentage/amount` | Documented |

### UI / API Coverage

| Layer | Coverage |
|-------|----------|
| **UI** | COD option in payment step, no extra fields, confirmation **(Assumption)** |
| **API** | `POST /payment/check` and `POST /invoices` / `POST /invoices/guest` with `cash-on-delivery` + `{}` **(Documented schema; live test Assumption)** |

### Risks

- COD UI option not confirmed **(Medium)**
- Payment check runtime behavior not live-tested **(Medium)**
- Initial invoice status for COD unknown **(Low–Medium)**

---

## 8. Invoice

### Requirement

Generate an invoice (order) on successful checkout containing line items, billing details, totals, and an invoice number; allow retrieval, search, status management, and PDF download. **(Documented)**

### Acceptance Criteria

| ID | Criterion | Source |
|----|-----------|--------|
| INV-01 | `POST /invoices` creates invoice (authenticated) | Documented |
| INV-02 | `POST /invoices/guest` creates guest invoice | Documented |
| INV-03 | Response includes `invoice_number`, `invoice_date`, billing fields, `subtotal`, `total`, `status`, `invoicelines` | Documented |
| INV-04 | Line items: `product_id`, `quantity`, `unit_price`, discounts, `product` | Documented |
| INV-05 | Invoice number example: `INV-2022000002` | Documented |
| INV-06 | `cart_id` required on creation | Documented |
| INV-07 | `GET /invoices` — user sees own; admin sees all (paginated via `page`) | Documented |
| INV-08 | `GET /invoices/{invoiceId}` returns specific invoice | Documented |
| INV-09 | `GET /invoices/search?q=` on `invoice_number`, `billing_street`, `status` (`q` required) | Documented |
| INV-10 | PDF download uses `{invoice_number}` path: `GET /invoices/{invoice_number}/download-pdf` | Documented |
| INV-11 | PDF status: `INITIATED`, `IN_PROGRESS`, `COMPLETED` via `download-pdf-status` | Documented |
| INV-12 | `PUT /invoices/{invoiceId}/status` — enum: `AWAITING_FULFILLMENT` … `COMPLETED` | Documented |
| INV-13 | Initial `status` after creation | **Assumption** |
| INV-14 | UI order confirmation with invoice number | **Assumption** |
| INV-15 | UI order history at `/account` | **Assumption** (Cloudflare challenge observed on `/account`) |

### Positive Flow

1. Checkout completes successfully **(Documented dependency)**
2. `POST /invoices` (or `/invoices/guest`) returns `InvoiceResponse` with `invoice_number` and line items **(Documented)**
3. Line items reflect cart products and quantities **(Assumption)**
4. `subtotal` and `total` calculated correctly **(Assumption)**
5. User views own orders via `GET /invoices` **(Documented)**
6. User views single invoice via `GET /invoices/{invoiceId}` **(Documented)**
7. Poll PDF status until `COMPLETED`, then download **(Documented)**

**Admin alternate path:** Admin retrieves all invoices via `GET /invoices` **(Documented)**

### Negative Flow

| Scenario | Expected | Source |
|----------|----------|--------|
| Missing `cart_id` | HTTP `422` | **Assumption** |
| Invalid `cart_id` | HTTP `404` | Documented |
| `POST /invoices` without auth | HTTP `401` | Documented |
| Missing billing fields | HTTP `422` | Documented |
| `GET /invoices` without auth | HTTP `401` | Documented |
| `GET /invoices/search` without required `q` | Error response | Documented |
| Customer accesses another user's invoice by ID | HTTP `401` or `404` | **Assumption** |
| PDF for non-existent invoice | HTTP `404` | Documented |
| PDF download without auth | HTTP `401` | Documented |
| PDF download before status `COMPLETED` | Behavior undefined | **Assumption** |

### Edge Cases

| Case | Notes | Source |
|------|-------|--------|
| `invoiceId` (ULID) vs `invoice_number` (`INV-…`) — different path params | Download uses `invoice_number`; get uses `invoiceId` | Documented |
| Invoice with discounts | `additional_discount_percentage/amount` | Documented |
| Async PDF — poll `INITIATED` → `IN_PROGRESS` → `COMPLETED` | Status workflow | Documented |
| Thor Hammer second order blocked | One-per-customer rule | Observed text; enforcement **Assumption** |
| User with zero orders — empty paginated list | New account | **Assumption** |
| Invalid `status_message` on status update (not 5–50 chars) | HTTP `422` | Documented |

### UI / API Coverage

| Layer | Coverage |
|-------|----------|
| **UI** | Order confirmation, invoice number, order history, PDF download **(Assumption)**; `/account` Cloudflare challenge **(Observed)** |
| **API** | `POST /invoices`, `POST /invoices/guest`, `GET /invoices`, `GET /invoices/{invoiceId}`, `GET /invoices/search`, `PUT /invoices/{invoiceId}/status`, PDF endpoints **(Documented)** |

### Risks

- Totals/discount calculation not verified **(High)**
- Async PDF polling adds test complexity **(Medium)**
- Order history UI not verified; Cloudflare on `/account` **(High)**
- Cross-user invoice access not live-tested **(High — security)**
- Shared environment data mutability **(Medium)**

---

## Cross-Feature Flow

```text
Registration ──► Login ──► (Forgot password)
                    │
Product Search/Browse ──► Product Details ──► Cart ──► Checkout ──┬── Authenticated ──► Invoice
                                                                   └── Guest ──────────► Invoice
                                                                              │
                                                                         COD (payment method)
```

---

## Assumption Summary (Requires Validation)

| Priority | Item | Feature |
|----------|------|---------|
| P0 | Product detail UI (name, price, add-to-cart, stock) | Product details |
| P0 | Cart page UI (items, qty, totals) | Cart |
| P0 | Checkout forms (all 4 steps) | Checkout |
| P0 | COD and invoice end-to-end creation | COD / Invoice |
| P1 | Registration and login UI validation messages | Registration / Login |
| P1 | Out-of-stock add-to-cart behavior | Cart |
| P1 | `GET /invoices` user scoping (own invoices only) | Invoice |
| P1 | Guest checkout UI path | Checkout |
| P2 | Thor Hammer one-per-customer enforcement | Product details / Cart |
| P2 | Parent category should aggregate child products | Search / Browse |
| P2 | Google OAuth and TOTP login flows | Login |
| P2 | `POST /payment/check` runtime behavior and UI timing | Checkout / COD |

---

## Validation Status

| Feature | Documented ACs | Observed ACs | Assumptions (in AC table) |
|---------|---------------|--------------|----------------------------|
| Registration | 8 | 2 | 1 |
| Login | 11 | 4 | 3 |
| Product search / browse | 11 | 8 | 3 |
| Product details | 7 | 4 | 3 |
| Cart | 10 | 1 | 3 |
| Checkout | 9 | 1 | 4 |
| COD | 3 | 0 | 3 |
| Invoice | 12 | 1 | 3 |

*Assumption counts reflect tagged items in acceptance-criteria tables only; additional assumptions appear in flows and edge cases.*

---

*Version 1.2 | 2026-08-12 | Source: requirements/application-overview.md, OpenAPI v5.0.0*
