# Application Overview — Practice Software Testing Toolshop (v5.0)

## Document Purpose

This document captures an initial analysis of the **Practice Software Testing Toolshop** application to support manual testing, Playwright UI automation, and API automation for the QA assessment.

**Application under test (AUT):** [https://practicesoftwaretesting.com/](https://practicesoftwaretesting.com/)  
**API base URL:** [https://api.practicesoftwaretesting.com](https://api.practicesoftwaretesting.com)  
**API documentation (OpenAPI/Swagger):** [https://api.practicesoftwaretesting.com/api/documentation](https://api.practicesoftwaretesting.com/api/documentation)  
**OpenAPI spec (v5.0.0):** [https://api.practicesoftwaretesting.com/docs?api-docs.json](https://api.practicesoftwaretesting.com/docs?api-docs.json)  
**Project documentation:** [https://testsmith-io.github.io/practice-software-testing/](https://testsmith-io.github.io/practice-software-testing/)

---

## Legend

Each finding in this document is labeled using one of the following:

| Label | Meaning |
|-------|---------|
| **Observed** | Directly seen during UI inspection, API response review, or OpenAPI specification review |
| **Assumption** | Reasonable inference based on partial evidence; not fully verified end-to-end |
| **Needs verification** | Requires hands-on exploration (UI session, API call, or admin access) before treating as confirmed |

---

## Application Summary

| Attribute | Detail | Label |
|-----------|--------|-------|
| Application name | Practice Software Testing — Toolshop | **Observed** (UI page title: `v5.0`) |
| Type | E-commerce toolshop (small ecommerce) | **Observed** (project documentation) |
| Sprint version | Sprint 5 (latest hosted version) | **Observed** (project documentation) |
| Frontend | Angular 20, Bootstrap 5 | **Observed** (project documentation) |
| Backend | Laravel 12 REST API | **Observed** (project documentation) |
| API version | 5.0.0 | **Observed** (OpenAPI `info.version`) |
| Total products (current dataset) | 50 products, paginated (9 per page, 6 pages) | **Observed** (live `GET /products?page=1`) |

---

## 1. Major Functional Modules

| Module | Description | Label |
|--------|-------------|-------|
| **Product catalog** | Browse, search, filter, and view products by category and brand | **Observed** (UI homepage + API `/products`, `/categories`, `/brands`) |
| **Product details** | Individual product pages with related products | **Observed** (UI route `/product/{id}` shows "Related products"; full detail rendering **needs verification** due to JS-rendered content) |
| **Authentication** | Login, registration, forgot password, token-based API auth | **Observed** (UI `/auth/*` routes + API `/users/login`, `/users/register`, etc.) |
| **Shopping cart** | Create cart, add/update/remove items | **Observed** (API `/carts/*`; UI `/cart` route exists) |
| **Checkout & orders** | Multi-step checkout ending in invoice/order creation | **Observed** (UI `/checkout` steps + API `/invoices`, `/payment/check`) |
| **Invoices / order history** | View, search, update status, download PDF | **Observed** (API `/invoices/*`) |
| **User account management** | Profile, password change, address details | **Observed** (API `/users/me`, `/users/{userId}`; UI `/account` **needs verification** — Cloudflare challenge encountered) |
| **Favorites / wishlist** | Save products to favorites (authenticated users) | **Observed** (API `/favorites/*`) |
| **Contact / messaging** | Submit contact messages, replies, file attachments | **Observed** (API `/messages/*`; UI `/contact` **needs verification**) |
| **Postcode lookup** | Address lookup by country/postcode during billing | **Observed** (API `/postcode-lookup`) |
| **TOTP (2FA)** | Setup and verify time-based one-time passwords | **Observed** (API `/totp/setup`, `/totp/verify`; UI exposure **needs verification**) |
| **Admin / PIM / reporting** | Product Information Management, entity CRUD, sales reports | **Observed** (API admin-gated endpoints + project docs for Sprint 5); admin UI routes **need verification** |
| **Bug hunting / testing aids** | Links to testing guide and documentation | **Observed** (UI banner: "Practice Black Box Testing & Bug Hunting Testing Guide") |

---

## 2. User Journeys

### 2.1 Guest — Browse and discover products

| Step | Action | Label |
|------|--------|-------|
| 1 | Land on homepage with product grid | **Observed** |
| 2 | Apply sort (name, price, CO₂ rating) | **Observed** (UI filter panel) |
| 3 | Filter by price range slider (0–1100) | **Observed** (UI) |
| 4 | Search by keyword | **Observed** (UI search box; API `GET /products/search?q=`) |
| 5 | Filter by category (Hand Tools, Power Tools, Other + subcategories) | **Observed** (UI + API category tree) |
| 6 | Filter by brand (ForgeFlex Tools, MightyCraft Hardware) | **Observed** (UI + API `/brands`) |
| 7 | Filter eco-friendly products only | **Observed** (UI sustainability toggle) |
| 8 | Open product detail page | **Observed** (route exists; detail fields **need verification** in UI) |
| 9 | View related products on detail page | **Observed** (UI section heading on product page) |

### 2.2 Guest — Contact support

| Step | Action | Label |
|------|--------|-------|
| 1 | Navigate to contact page | **Assumption** (route `/contact` exists; page content blocked by Cloudflare during inspection) |
| 2 | Submit name, email, subject, message | **Observed** (API `POST /messages` schema: `ContactRequest`) |

### 2.3 Customer — Register and sign in

| Step | Action | Label |
|------|--------|-------|
| 1 | Open registration page (`/auth/register`) | **Observed** (route loads; form fields **need verification**) |
| 2 | Complete registration with profile/address data | **Observed** (API `POST /users/register` with `UserRequest` schema) |
| 3 | Sign in with email and password | **Observed** (UI login form + API `POST /users/login` returns Bearer token) |
| 4 | Sign in with Google | **Observed** (UI "Sign in with Google" button); OAuth flow behavior **needs verification** |
| 5 | Use forgot-password flow | **Observed** (UI `/auth/forgot-password` + API `POST /users/forgot-password`) |
| 6 | Enable TOTP (optional) | **Observed** (API only); UI journey **needs verification** |

### 2.4 Customer — Purchase flow (authenticated)

| Step | Action | Label |
|------|--------|-------|
| 1 | Browse and select products | **Observed** |
| 2 | Add product(s) to cart | **Observed** (API: `POST /carts` → `POST /carts/{id}` with `product_id`, `quantity`) |
| 3 | Review cart (`/cart`) | **Observed** (route exists; cart UI contents **need verification**) |
| 4 | Proceed to checkout (`/checkout`) | **Observed** |
| 5 | Sign in (checkout step 2) | **Observed** (checkout wizard shows step "Sign in") |
| 6 | Enter billing address (step 3) | **Observed** (checkout wizard + API invoice billing fields + `/postcode-lookup`) |
| 7 | Select payment method and pay (step 4) | **Observed** (checkout wizard + API `payment_method` enum + `POST /payment/check`) |
| 8 | Invoice/order created | **Observed** (API `POST /invoices` with `cart_id` and billing/payment payload) |
| 9 | View order history / download invoice PDF | **Observed** (API `GET /invoices`, PDF download endpoints); UI **needs verification** |

### 2.5 Customer — Guest checkout

| Step | Action | Label |
|------|--------|-------|
| 1 | Complete checkout without logging in | **Assumption** (API supports `POST /invoices/guest` with `guest_email`, `guest_first_name`, `guest_last_name`) |
| 2 | Guest provides billing and payment details | **Observed** (guest invoice schema extends `InvoiceRequest`) |
| Full UI guest checkout path | | **Needs verification** |

### 2.6 Customer — Account maintenance

| Step | Action | Label |
|------|--------|-------|
| 1 | View current profile | **Observed** (API `GET /users/me`) |
| 2 | Update profile/address | **Observed** (API `PUT/PATCH /users/{userId}`) |
| 3 | Change password | **Observed** (API `POST /users/change-password`) |
| 4 | Manage favorites | **Observed** (API `/favorites`) |
| 5 | View own invoices only | **Observed** (API: "`user` retrieves only related invoices") |
| 6 | View own contact messages | **Observed** (API: "`user` retrieves only related messages") |
| Account UI at `/account` | | **Needs verification** (Cloudflare challenge during inspection) |

### 2.7 Admin — Back-office operations

| Step | Action | Label |
|------|--------|-------|
| 1 | Sign in as admin | **Observed** (default admin account in project documentation) |
| 2 | Manage products, categories, brands (PIM) | **Observed** (API CRUD on `/products`, `/categories`, `/brands`; delete requires admin) |
| 3 | View all invoices and update order status | **Observed** (API `/invoices`, `/invoices/{invoiceId}/status`) |
| 4 | View/respond to all contact messages | **Observed** (API `/messages`) |
| 5 | View sales reports | **Observed** (API `/reports/*` — admin role required) |
| 6 | Manage users | **Observed** (API `/users`, delete requires admin) |
| Admin UI entry point and screens | | **Needs verification** |

---

## 3. Authentication-Related Functionality

| Feature | Details | Label |
|---------|---------|-------|
| Email/password login | UI form fields: Email address, Password | **Observed** |
| API login | `POST /users/login` with `email`, `password`; returns `access_token`, `token_type` (Bearer), `expires_in` (example: 120) | **Observed** (OpenAPI) |
| Registration | `POST /users/register` | **Observed** (OpenAPI) |
| Forgot password | UI at `/auth/forgot-password`; API sets password to `welcome02` per OpenAPI description | **Observed** (OpenAPI explicitly documents reset behavior) |
| Change password | `POST /users/change-password` (authenticated) with `current_password`, `new_password`, `new_password_confirmation` | **Observed** |
| Logout | `GET /users/logout` invalidates token | **Observed** |
| Token refresh | `GET /users/refresh` | **Observed** |
| Google sign-in | UI button "Sign in with Google"; `UserResponse.provider` field exists | **Observed** (partial); full OAuth flow **needs verification** |
| TOTP / 2FA | `POST /totp/setup`, `POST /totp/verify`; `UserResponse.totp_enabled` | **Observed** (API); UI **needs verification** |
| Role-based access | Admin vs user roles affect data visibility and destructive operations | **Observed** (multiple API endpoint descriptions) |
| Account lockout tracking | `UserResponse.failed_login_attempts` field | **Observed** (OpenAPI schema); enforcement rules **need verification** |
| User enabled/disabled | `UserResponse.enabled` field | **Observed** (OpenAPI schema); UI impact **needs verification** |

### Default test accounts (from project documentation)

| Name | Role | Email | Password | Label |
|------|------|-------|----------|-------|
| John Doe | admin | admin@practicesoftwaretesting.com | welcome01 | **Observed** (project documentation) |
| Jane Doe | user | customer@practicesoftwaretesting.com | welcome01 | **Observed** |
| Jack Howe | user | customer2@practicesoftwaretesting.com | welcome01 | **Observed** |
| Bob Smith | user | customer3@practicesoftwaretesting.com | pass123 | **Observed** |

---

## 4. Product-Related Functionality

| Feature | Details | Label |
|---------|---------|-------|
| Product listing | Homepage displays product cards (e.g., Combination Pliers, Hammer, Thor Hammer) | **Observed** |
| Pagination | API: 9 products per page, 50 total, 6 pages | **Observed** (live API) |
| Product detail page | Route: `/product/{productId}` | **Observed** |
| Related products | Section shown on product detail page; API `GET /products/{productId}/related` | **Observed** |
| Product attributes | `name`, `description`, `price`, `in_stock`, `co2_rating`, `is_eco_friendly`, `is_location_offer`, `is_rental`, `brand`, `category`, `product_image` | **Observed** (live API + OpenAPI) |
| Out-of-stock product | Long Nose Pliers: `in_stock: false` | **Observed** (live API) |
| Location offer | Some products have `is_location_offer: true` (e.g., Bolt Cutters, Claw Hammer) | **Observed**; business meaning **needs verification** |
| Rental products | `is_rental` flag; API filter `is_rental` query param | **Observed**; rental UX **needs verification** |
| Product specifications | API `GET/POST /products/{productId}/specs` | **Observed** (OpenAPI); UI display **needs verification** |
| Product CRUD (admin/PIM) | `POST/PUT/PATCH/DELETE /products` | **Observed** (OpenAPI) |
| CO₂ rating | Values observed as single letters (e.g., `"D"`); UI sort: A–E | **Observed** |
| Product image attribution | Image metadata includes photographer/source (Unsplash) | **Observed** (live API) |
| Thor Hammer purchase limit | Description states: "only one Thor Hammer is permitted per customer" | **Observed** (product description in live API); enforcement **needs verification** |

### Category structure (observed via API)

| Parent category | Subcategories |
|---------------|---------------|
| Hand Tools | Hammer, Hand Saw, Wrench, Screwdriver, Pliers, Chisels, Measures |
| Power Tools | Grinder, Sander, Saw, Drill |
| Other | Tool Belts, Storage Solutions, Workbench, Safety Gear, Fasteners |

**Brands:** ForgeFlex Tools, MightyCraft Hardware — **Observed**

---

## 5. Search and Filter Functionality

### 5.1 UI filters (homepage / category pages)

| Filter | Options / behavior | Label |
|--------|-------------------|-------|
| Sort | Name (A–Z), Name (Z–A), Price (High–Low), Price (Low–High), CO₂ Rating (A–E), CO₂ Rating (E–A) | **Observed** |
| Price range | Slider from 0 to 1100 | **Observed** |
| Search | Text search box with clear (X) control | **Observed** |
| Category | Hierarchical: Hand Tools, Power Tools, Other + subcategories | **Observed** |
| Brand | ForgeFlex Tools, MightyCraft Hardware | **Observed** |
| Sustainability | "Show only eco-friendly products" checkbox | **Observed** |

### 5.2 API filters (`GET /products`)

| Parameter | Purpose | Label |
|-----------|---------|-------|
| `by_brand` | Filter by brand ID | **Observed** |
| `by_category` | Filter by category ID | **Observed** |
| `is_rental` | Filter rental products | **Observed** |
| `between` | Price range, e.g. `price,10,30` | **Observed** |
| `sort` | e.g. `name,asc`, `price,desc` | **Observed** |
| `page` | Pagination | **Observed** |
| `GET /products/search?q=` | Search on product `name` column | **Observed** |
| `QUERY /products` | HTTP QUERY variant (JSON body filters) | **Observed** (OpenAPI) |

### 5.3 Category page behavior

| Finding | Label |
|---------|-------|
| Route `/category/hand-tools` renders category page with same filter panel | **Observed** |
| Page displayed "There are no products found" for parent category `hand-tools` | **Observed** |
| Whether parent categories should show aggregated child products | **Needs verification** (possible filter/data issue or expected behavior) |

---

## 6. Cart Functionality

| Feature | API endpoint / behavior | Label |
|---------|------------------------|-------|
| Create cart | `POST /carts` → returns `id` | **Observed** |
| Add item | `POST /carts/{id}` with `product_id`, `quantity` | **Observed** |
| Get cart | `GET /carts/{cartId}` | **Observed** |
| Update quantity | `PUT /carts/{cartId}/product/quantity` | **Observed** |
| Remove product | `DELETE /carts/{cartId}/product/{productId}` | **Observed** |
| Delete cart | `DELETE /carts/{cartId}` (returns 401 Unauthorized in schema) | **Observed** (OpenAPI); auth requirement **needs verification** |
| Cart UI | Route `/cart` exists | **Observed**; cart contents and interactions **need verification** |
| Guest cart persistence | Cart ID likely stored client-side (cookie/local storage) | **Assumption**; mechanism **needs verification** |
| Out-of-stock add to cart | Long Nose Pliers is out of stock | **Observed** (data); UI/API block behavior **needs verification** |
| Price recalculation on cart update | Invoice has `subtotal`, `total`, discounts | **Assumption**; cart-level totals **need verification** |

---

## 7. Checkout Functionality

### 7.1 UI checkout wizard (observed at `/checkout`)

| Step # | Step name | Label |
|--------|-----------|-------|
| 1 | Cart | **Observed** |
| 2 | Sign in | **Observed** |
| 3 | Billing Address | **Observed** |
| 4 | Payment | **Observed** |

### 7.2 API checkout / billing

| Feature | Details | Label |
|---------|---------|-------|
| Billing fields (required) | `billing_street`, `billing_city`, `billing_state`, `billing_country`, `billing_postal_code` | **Observed** (`InvoiceRequest`) |
| Postcode lookup | `GET /postcode-lookup?country=&postcode=&house_number=` returns street, city, state | **Observed** |
| Payment methods | `bank-transfer`, `cash-on-delivery`, `credit-card`, `buy-now-pay-later`, `gift-card` | **Observed** |
| Payment details by method | Credit card (number, expiry, CVV, holder); gift card (number, validation code); bank transfer (bank name, account); BNPL (monthly installments); COD (empty object) | **Observed** |
| Payment validation | `POST /payment/check` before/during checkout | **Observed** (OpenAPI); when invoked in UI flow **needs verification** |
| Authenticated checkout | `POST /invoices` (requires auth) | **Observed** |
| Guest checkout | `POST /invoices/guest` with guest name/email fields | **Observed** |
| Cart reference | `cart_id` required on invoice creation | **Observed** |

---

## 8. Invoice Functionality

| Feature | Details | Label |
|---------|---------|-------|
| Create invoice (order) | `POST /invoices` or `POST /invoices/guest` | **Observed** |
| List invoices | `GET /invoices` — admin sees all, user sees own | **Observed** |
| Get invoice by ID | `GET /invoices/{invoiceId}` | **Observed** |
| Search invoices | `GET /invoices/search?q=` on `invoice_number`, `billing_street`, `status` | **Observed** |
| Update invoice | `PUT/PATCH /invoices/{invoiceId}` | **Observed** |
| Invoice line items | `invoicelines` with `product`, `quantity`, `unit_price`, discounts | **Observed** (OpenAPI `InvoiceResponse`) |
| Invoice totals | `subtotal`, `total`, `additional_discount_percentage`, `additional_discount_amount` | **Observed** |
| Order status values | `AWAITING_FULFILLMENT`, `ON_HOLD`, `AWAITING_SHIPMENT`, `SHIPPED`, `COMPLETED` | **Observed** (`PUT /invoices/{invoiceId}/status`) |
| Status message | Optional `status_message` (5–50 chars) | **Observed** |
| PDF generation | `GET /invoices/{invoice_number}/download-pdf` | **Observed** |
| PDF status polling | `GET /invoices/{invoice_number}/download-pdf-status` — statuses: `INITIATED`, `IN_PROGRESS`, `COMPLETED` | **Observed** |
| Invoice number format | Example: `INV-2022000002` | **Observed** (OpenAPI example) |
| UI order history / invoice view | | **Needs verification** |

---

## 9. User / Account Functionality

| Feature | Details | Label |
|---------|---------|-------|
| Registration fields | `first_name`, `last_name`, `email`, `password` (required); optional `address`, `phone`, `dob` | **Observed** (`UserRequest`) |
| Password rules | Min 8 chars; must include uppercase, lowercase, number, symbol | **Observed** (OpenAPI description) |
| DOB rules | Must be valid date between 18 and 75 years ago | **Observed** (OpenAPI description) |
| Field length limits | e.g. first_name max 40, last_name max 20, email max 256 | **Observed** |
| Profile retrieval | `GET /users/me` | **Observed** |
| Profile update | `PUT/PATCH /users/{userId}` | **Observed** |
| User search (admin) | `GET /users/search?q=` on `first_name`, `last_name`, `city` | **Observed** |
| Favorites | Add/list/delete favorites (authenticated) | **Observed** |
| Contact messages (own) | List and view own messages when authenticated | **Observed** |
| Provider field | Suggests social login accounts (`provider` nullable) | **Observed** (schema) |
| Account page UI | `/account` | **Needs verification** |

---

## 10. Important Negative / Error Scenarios

| Scenario | Expected behavior (source) | Label |
|----------|---------------------------|-------|
| Login with invalid credentials | API login failure response | **Needs verification** (endpoint exists; response body not inspected live) |
| Register with duplicate email | `409 DuplicateConflict` | **Observed** (OpenAPI) |
| Register with weak password | `422 Unprocessable Entity` | **Assumption** (password rules documented) |
| Register with invalid DOB (under 18 / over 75) | Validation failure | **Assumption** (rule documented in schema) |
| Access protected endpoint without token | `401 Unauthorized` | **Observed** (OpenAPI response schemas) |
| Access admin-only delete without admin role | `401` or `403` | **Observed** (delete endpoints document admin requirement) |
| Add non-existent product to cart | `404 Item Not Found` | **Observed** (OpenAPI) |
| Add out-of-stock product to cart | Block or allow with warning | **Needs verification** |
| Checkout with empty cart | Validation failure | **Needs verification** |
| Checkout with invalid payment details | `POST /payment/check` failure | **Needs verification** |
| Invalid postcode lookup | `422` or `502` upstream failure | **Observed** (OpenAPI) |
| Request non-existent product | `404` | **Observed** |
| Delete cart/product from cart without auth | `401` on some cart delete operations | **Observed** (OpenAPI) |
| Duplicate favorite | `409 DuplicateConflict` | **Observed** |
| TOTP setup when already enabled | `400` error | **Observed** |
| Invalid TOTP code | `400 Invalid TOTP` | **Observed** |
| Forgot password for unknown email | Response behavior | **Needs verification** |
| Thor Hammer — second purchase by same customer | Should be blocked per product description | **Needs verification** |
| Parent category page shows no products | `/category/hand-tools` empty state | **Observed**; may be defect or expected — **needs verification** |
| Expired access token | `401` on protected calls; refresh via `/users/refresh` | **Assumption**; **needs verification** |
| Cloudflare bot protection | Some routes (`/account`, `/contact`) triggered security verification | **Observed**; impacts automated UI testing |

---

## 11. Important Business Rules

| Rule | Source | Label |
|------|--------|-------|
| Bearer token authentication for protected API operations | OpenAPI `security: apiAuth` on multiple endpoints | **Observed** |
| Admin role required for DELETE on brands, categories, products, users | OpenAPI endpoint descriptions | **Observed** |
| Admin sees all invoices/messages; user sees only their own | OpenAPI endpoint descriptions | **Observed** |
| Invoice creation requires valid `cart_id` and complete billing address | `InvoiceRequest` required fields | **Observed** |
| Payment method determines required `payment_details` shape | `InvoiceRequest.payment_details` oneOf schemas | **Observed** |
| Forgot password resets password to `welcome02` | OpenAPI description on `/users/forgot-password` | **Observed** |
| Password complexity on registration | Uppercase + lowercase + number + symbol, min 8 chars | **Observed** |
| DOB must represent age 18–75 | OpenAPI `UserRequest.dob` description | **Observed** |
| Product search matches `name` column only | OpenAPI `/products/search` description | **Observed** |
| Invoice search matches `invoice_number`, `billing_street`, `status` | OpenAPI `/invoices/search` description | **Observed** |
| PDF download is asynchronous (status polling required) | OpenAPI PDF status endpoint | **Observed** |
| Order status workflow uses defined enum values | OpenAPI `InvoiceStatusRequest` | **Observed** |
| Thor Hammer limited to one per customer | Product description text | **Observed** (text); enforcement **needs verification** |
| Contact message: email required when not authenticated | `ContactRequest` schema | **Observed** |
| Contact message field limits | subject/message max lengths (120/250) | **Observed** |
| Token expiry (~120 seconds per example) | OpenAPI `TokenResponse.expires_in` example | **Observed** (example value); actual TTL **needs verification** |

---

## 12. Areas with Highest Testing Risk

| Risk area | Rationale | Priority |
|-----------|-----------|----------|
| **Checkout end-to-end (UI + API)** | Multi-step wizard (cart → auth → billing → payment), multiple payment methods, guest vs authenticated paths, postcode lookup integration | **High** |
| **Authentication & authorization** | Bearer tokens, role-based data scoping (admin vs user), Google OAuth, TOTP, token expiry/refresh, forgot-password side effect | **High** |
| **Cart state management** | Cart created via API; persistence across sessions; quantity updates; out-of-stock handling; cart-to-invoice transition | **High** |
| **Invoice / order lifecycle** | Async PDF generation, status transitions, discounts/totals calculation, search and pagination | **High** |
| **Search, sort, and filter consistency** | UI filters must align with API query params; parent category empty state; CO₂ and eco-friendly filters; price range edge cases | **Medium–High** |
| **Product catalog edge cases** | Out-of-stock, location offers, rentals, Thor Hammer one-per-customer rule, related products | **Medium–High** |
| **Form validation (registration, billing, payment)** | Many field-level rules and method-specific payment payloads; 422 responses | **Medium** |
| **Admin / reporting module** | Broad API surface, role-gated reports, PIM CRUD; admin UI not yet verified | **Medium** |
| **Contact / messaging** | Guest vs authenticated submission, file attachments, admin replies, status workflow | **Medium** |
| **UI vs API contract drift** | Application designed for API testing practice; UI may not expose all API features | **Medium** |
| **Cloudflare / bot protection** | May block automated UI access on certain routes (`/account`, `/contact`) | **Medium** (test environment concern) |
| **Data mutability on shared environment** | Hosted instance is shared; test data may be modified by other users | **Medium** (test strategy concern) |

---

## 13. API Module Reference (for test planning)

The following API resource groups are documented in OpenAPI v5.0.0 and are relevant for API automation scope:

| Tag / resource | Key endpoints | Auth notes |
|----------------|---------------|------------|
| Brand | `/brands`, `/brands/search`, `/brands/{brandId}` | Delete: admin |
| Cart | `/carts`, `/carts/{id}`, `/carts/{cartId}/product/*` | Mixed |
| Category | `/categories`, `/categories/tree`, `/categories/search` | Delete: admin |
| Contact | `/messages`, `/messages/{messageId}/*` | Scoped by role |
| Favorite | `/favorites`, `/favorites/{favoriteId}` | User auth required |
| Image | `/images` | **Needs verification** |
| Invoice | `/invoices`, `/invoices/guest`, `/invoices/search`, PDF endpoints | Auth for most |
| Payment | `/payment/check` | **Needs verification** |
| Postcode | `/postcode-lookup` | Public |
| Product | `/products`, `/products/search`, `/products/{productId}/*` | Delete: admin |
| Product Spec | `/products/{productId}/specs` | **Needs verification** |
| Reports | `/reports/*` (6 report endpoints) | Admin |
| TOTP | `/totp/setup`, `/totp/verify` | Authenticated |
| User | `/users/login`, `/users/register`, `/users/me`, `/users/{userId}` | Mixed |

---

## 14. Out of Scope / Not Yet Verified

The following items were **not** confirmed during this analysis and should be explored in the next testing phase:

- [ ] Full product detail page content (name, price, add-to-cart button, stock indicator)
- [ ] Cart page UI (line items, quantities, totals, proceed to checkout)
- [ ] Complete checkout forms and validation messages per payment method
- [ ] Account management UI screens
- [ ] Admin UI / PIM screens and navigation
- [ ] Favorites UI workflow
- [ ] Google OAuth sign-in end-to-end
- [ ] TOTP setup in UI
- [ ] Invoice/order history UI and PDF download UX
- [ ] Contact form UI and file attachment flow
- [ ] Behavior when adding out-of-stock products
- [ ] Thor Hammer one-per-customer enforcement
- [ ] Parent category vs subcategory product listing behavior
- [ ] Rental and location-offer product UX

---

## 15. Analysis Sources

| Source | Date of access | Reliability |
|--------|----------------|-------------|
| UI: `https://practicesoftwaretesting.com/` (homepage, login, checkout, forgot-password, category, product routes) | 2026-08-12 | Direct observation (some pages JS-rendered or Cloudflare-protected) |
| OpenAPI spec v5.0.0 | 2026-08-12 | Authoritative for API contract |
| Live API: `GET /products?page=1`, `GET /categories/tree` | 2026-08-12 | Direct observation |
| Project documentation (GitHub README / docs site) | 2026-08-12 | Authoritative for accounts, sprint scope, tech stack |

---

## 16. Recommended Next Steps

1. **Manual exploratory session** — Walk through guest browse, customer purchase, and account flows; capture screenshots as evidence.
2. **Verify flagged items** — Resolve all "Needs verification" entries in sections 2–12.
3. **Define smoke vs regression scope** — Smoke: catalog browse, login, add-to-cart, checkout (one payment method). Regression: all payment methods, guest checkout, invoices, favorites, admin reports.
4. **Test data strategy** — Use seeded accounts; plan cart/invoice cleanup on shared environment; document Thor Hammer and out-of-stock product IDs.
5. **Download OpenAPI spec** — Store under `prism/openapi/` for Prism contract testing in a later phase.

---

*Document version: 1.0 | Created: 2026-08-12 | Author: QA Assessment — Application Analysis Phase*
