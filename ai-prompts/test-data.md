# Reusable Synthetic Test Data

Use a unique `{runId}` (UTC timestamp plus worker ID) per run. Create users and carts during setup, never reuse production records, and remove disposable data when the environment supports cleanup. Passwords and tokens must come from secure test configuration.

## Users

| Alias | Data | Use |
|---|---|---|
| `registeredUser` | `qa.customer+{runId}@example.test`; Test Customer; DOB `1990-01-01`; phone `9999999999`; unique generated password `Qa!{digits}aA1` | Registration, login, authenticated checkout |
| `duplicateUser` | Same payload and email as `registeredUser` | Duplicate registration |
| `guestUser` | `qa.guest+{runId}@example.test`; Test Guest | Guest checkout |
| `restrictedProductUser` | `qa.limit+{runId}@example.test`; Limit Tester; unique generated registration password | One-per-customer rule |
| `invalidLogin` | `registeredUser.email`; non-matching password from secure test configuration | Invalid login |

## Products

Resolve product fixtures from the test catalog at runtime; do not rely on mutable IDs.

| Alias | Selection rule | Use |
|---|---|---|
| `inStockProduct` | First `in_stock=true` item, excluding restricted products | Search, detail, cart, checkout |
| `outOfStockProduct` | First `in_stock=false` item | Add-to-cart rejection |
| `restrictedProduct` | Product configured with the one-per-customer rule | Purchase-limit test |
| `searchTerm` | Stable word from `inStockProduct.name` | Search test |

Store the resolved `id`, `name`, `price`, and `in_stock` values in run context.

## Cart

| Fixture | Data |
|---|---|
| `freshCart` | New cart ID per test; one `inStockProduct`; quantity `1` |
| `updatedCart` | `freshCart` with quantity changed to `2` |
| `emptyCart` | New cart with no items, or `freshCart` after removing all items |
| `restrictedCart` | New cart containing one `restrictedProduct` |

Expected line total: `unit_price × quantity`. Never share a cart across parallel tests.

## Checkout

```json
{
  "billing_street": "Autarboulevard 1",
  "billing_city": "Stroe",
  "billing_state": "Groningen",
  "billing_country": "NL",
  "billing_postal_code": "1011AB",
  "payment_method": "cash-on-delivery",
  "payment_details": {},
  "cart_id": "{freshCart.id}"
}
```

For guest checkout, add:

```json
{
  "guest_email": "qa.guest+{runId}@example.test",
  "guest_first_name": "Test",
  "guest_last_name": "Guest"
}
```

## Invoice

Capture generated values from the checkout response; never hardcode them.

| Alias | Source / assertion |
|---|---|
| `invoiceId` | Response `id`; non-empty |
| `invoiceNumber` | Response `invoice_number`; non-empty and unique |
| `invoiceTotal` | Matches checkout/cart total |
| `invoiceLines` | Match product ID, quantity, and unit price from the submitted cart |
| `invoiceOwner` | Matches `registeredUser`, or `guestUser` for guest checkout |

## Invalid API Requests

| Case | Request mutation | Expected |
|---|---|---|
| Invalid login | Valid synthetic email with non-matching configured password | Authentication failure; no token |
| Duplicate registration | Submit `registeredUser` payload twice | `409` |
| Missing cart product | Omit `product_id` from add-item payload | `422` |
| Unknown product | Use a generated ID confirmed absent from the catalog | `404` |
| Unauthorized invoice | Submit valid checkout payload without Bearer token | `401` |
| Missing billing data | Omit `billing_postal_code` | `422` |
| Unknown cart | Use a generated ID confirmed absent from carts | `404` |
| Missing search query | Call invoice/product search without required `q` | Client error; no successful result set |

