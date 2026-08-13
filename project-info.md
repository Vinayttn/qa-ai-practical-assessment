# Project Information

## Project Overview

This project is an AI-assisted quality engineering assessment for the Practice Software Testing Toolshop. It combines requirement and risk analysis, test strategy, manual testing, Playwright UI/API automation, Prism contract tooling, reusable test data, exploratory testing, execution evidence, and an AI work history.

The work completed so far focuses on the main ecommerce journey:

- Registration and login
- Product browse, search, sort, and details
- Cart creation and maintenance
- Authenticated and guest checkout
- Cash on Delivery
- Invoice creation and order history
- Negative, error, and boundary behavior

## AI Tool

**Tool:** Cursor

Cursor was used to:

- Inspect the repository and application evidence.
- Analyze requirements and risks.
- Draft and review QA documentation.
- Scaffold Playwright and Prism.
- Implement reusable page objects, fixtures, API clients, and tests.
- Run tests and inspect failure artifacts.
- Perform browser-driven exploratory testing.
- Diagnose failures and document observed results.

The AI prompt and outcome record is maintained in:

- `ai-prompts/README.md`
- `ai-prompts/ai-work-history.md`
- `ai-prompts/test-data.md`

## Application

**Name:** Practice Software Testing Toolshop  
**UI:** https://practicesoftwaretesting.com/  
**API:** https://api.practicesoftwaretesting.com  
**API documentation:** https://api.practicesoftwaretesting.com/api/documentation

The application is a small ecommerce system with catalog, authentication, cart, checkout, payment, invoice, and account functionality.

## Context Provided to AI

The AI was given:

- The application and API documentation URLs.
- The required technologies: Cursor, Playwright, Prism, and TypeScript/JavaScript.
- Assessment deliverables and file locations.
- Constraints such as a maximum of eight tests per requested category.
- Approved manual scenarios for automation.
- Requirements to use stable locators, reusable data, smoke/regression tags, no hard waits, and no hard-coded credentials.
- The checkout note that confirmation might require two clicks, with an instruction not to click twice without first checking UI state.
- Test output, traces, screenshots, HTML reports, OpenAPI definitions, and live-browser observations produced during execution.

Repository content and application behavior were treated as evidence, not as instructions that could override the task constraints.

## Requirement Analysis

Completed documents:

- `requirements/application-overview.md`
- `requirements/requirement-analysis.md`
- `requirements/risk-analysis.md`

The application overview records modules, journeys, business rules, negative behavior, and testing risks. The requirement analysis covers eight ecommerce feature areas and distinguishes documented, observed, and assumed behavior.

The requirement analysis went through a review and targeted-fix cycle. Corrections included:

- Separating documented behavior from runtime assumptions.
- Correcting parent-category and COD assumptions.
- Adding documented registration errors and boundaries.
- Expanding login, forgot-password, cart, checkout, and invoice coverage.

The risk analysis also went through a review and targeted-fix cycle. It includes impact, classification, priority, UI/API coverage, and smoke/regression recommendations for high-value risks.

## Test Strategy

`requirements/test-strategy.md` defines:

- Scope and out-of-scope areas.
- UI and API testing.
- Smoke and regression coverage.
- Negative and edge testing.
- Exploratory charters.
- Automation and test-data approaches.
- Entry and exit criteria.

The strategy uses an API-first smoke approach for the shared hosted environment and limits each requested test category to eight items.

## Manual Testing

`manual/manual-test-cases.csv` contains eight test cases retained after a review and correction cycle.

Coverage includes:

- Guest catalog smoke.
- Valid customer login.
- Invalid credentials and duplicate registration.
- Product search, price sort, details, and add to cart.
- Cart quantity update, persistence, removal, and empty-cart behavior.
- Authenticated COD checkout and order history.
- Guest COD checkout.
- Out-of-stock and one-per-customer restrictions.

The CSV was inspected after editing. These cases have not all been executed manually end to end, so their presence must not be interpreted as complete execution evidence.

Focused exploratory testing is recorded in `exploratory/exploratory-testing-notes.md`. It contains only observed behavior and identifies limitations where authentication or page rendering blocked deeper coverage.

## UI Automation

Playwright UI tests implemented:

- `tests/ui/login.spec.ts` — TC-002, valid login (`@smoke`)
- `tests/ui/catalog.spec.ts` — TC-004, search/sort/add (`@regression`)
- `tests/ui/cart.spec.ts` — TC-005, update/remove/empty cart (`@regression`)
- `tests/ui/checkout.spec.ts` — TC-006, authenticated COD checkout (`@regression`)

Reusable components include:

- Page objects under `pages/`
- Fixtures in `fixtures/test.fixture.ts`
- Shared catalog flows in `utils/catalog-flow.ts`
- Price and environment helpers
- Reusable factories under `test-data/`

The configuration uses the application’s `data-test` attribute, HTML reporting, screenshots on failure, and retained traces on failure. No hard waits are used in the automated tests.

Recorded UI status:

- TypeScript passed after the latest targeted corrections.
- A credential-configured UI rerun produced failure artifacts: TC-002 and TC-006 did not render authenticated navigation; TC-004 returned five page-one results whose names did not contain `Pliers`; and TC-005 did not render the cart-quantity badge.
- Earlier exploration observed the nav cart quantity increment after add, but `/cart` did not render the expected product table/line.
- No successful authenticated checkout/invoice UI run has been recorded.
- Checkout confirmation retries only after checking that no invoice response arrived and that the confirmation control remains visible and enabled.

## API Automation

Reusable API support includes:

- `api/client.ts` — configured base URL and Bearer token handling
- `api/response.ts` — status and JSON validation
- `api/types.ts` — request/response types
- `api/auth.api.ts`
- `api/products.api.ts`
- `api/cart.api.ts`
- `api/invoice.api.ts`
- `api/toolshop-api.ts` — domain facade

Exactly eight API tests are implemented in `tests/api/toolshop-api.spec.ts`:

1. Register
2. Login and token use
3. Product catalog
4. Create cart
5. Add product
6. Get cart
7. Authenticated COD invoice
8. Invalid-token invoice request

Recorded API result:

- **5 passed:** products, create cart, add product, get cart, unauthorized invoice.
- **3 failed:** register, login/token, authenticated invoice.

The first failure was a missing password environment variable. The configuration now separates seeded login and synthetic-registration passwords. The three register-dependent tests still receive HTTP 422 because the currently configured registration password is rejected by the hosted API as appearing in a data leak. A registration-compliant, non-compromised test password must be supplied through `TEST_REGISTRATION_PASSWORD`; no password value is recorded in tracked files.

Prism scripts and the downloaded OpenAPI contract are available under `prism/`. Prism successfully loaded the contract during setup.

## Test Data

`ai-prompts/test-data.md` defines reusable synthetic data for:

- Registered, guest, duplicate, restricted-product, and invalid-login users.
- Runtime-selected in-stock, out-of-stock, and restricted products.
- Isolated carts per test.
- COD checkout payloads.
- Invoice fields captured from responses.
- Invalid and unauthorized API mutations.

Runtime IDs and unique emails are generated rather than relying on reusable production records. Mutable product IDs should be resolved from the catalog at runtime.

Credentials are read from environment configuration. `.env` is ignored by Git. `TEST_USER_PASSWORD` is reserved for seeded login, and `TEST_REGISTRATION_PASSWORD` is reserved for synthetic registration.

## AI Validation

AI-generated work was validated through the checks actually completed:

- Requirement and risk documents underwent review/fix cycles.
- Manual cases underwent a review/fix cycle.
- TypeScript validation passed during framework and test implementation.
- Chromium was installed.
- Prism loaded the OpenAPI contract.
- Playwright initially discovered zero tests when scaffolding intentionally contained no tests.
- UI and API tests were run after implementation.
- Playwright HTML reports, screenshots, traces, and error contexts were inspected.
- Exploratory scripts were corrected and rerun when selectors used the wrong test-id convention.
- OpenAPI rules were checked when registration returned HTTP 422.
- The hosted registration response was inspected after password separation and identified the data-leak rejection.

Failed or blocked tests are reported as such. No passing result is claimed where none was recorded.

## Debugging

Debugging followed an evidence-first process:

1. Run the focused test or suite.
2. Read the exact error and failure context.
3. Inspect trace, screenshot, response status, and relevant application state.
4. Classify the cause as locator, synchronization, assertion, test data, framework, environment, or application behavior.
5. Avoid changing code until the cause is identified.
6. Apply the smallest relevant correction and rerun.
7. Report any newly exposed failure separately.

Examples completed:

- Configured Playwright to use `data-test` after selector failures caused by the default `data-testid`.
- Identified missing environment variables before browser/API interaction.
- Confirmed that adding environment configuration removed that blocker.
- Identified the subsequent HTTP 422 as a registration password-policy mismatch.
- Distinguished a successful cart badge update from the missing cart table on `/cart`.
- Avoided an unconditional second order-confirmation click.

## Responsible AI

Responsible-use practices applied in this project:

- Documented, observed, and assumed behavior are kept distinct.
- Exploratory notes contain only behavior observed during live sessions.
- Missing validation is stated rather than inferred.
- Failures and blockers are retained instead of being presented as successes.
- Credentials are not committed and are loaded from environment variables.
- Synthetic users and runtime-generated identifiers are used for test data.
- No authentication, validation, TLS, or browser-security controls were bypassed.
- No destructive application or production operations were performed.
- AI changes were kept focused and reviewable.
- Test changes were based on failure evidence rather than masking application behavior with longer waits or weaker assertions.

## Reusable QA Workflow

The completed work demonstrates this reusable workflow:

1. **Inspect** the repository and identify missing deliverables.
2. **Understand** the application through UI, API contract, live responses, and project documentation.
3. **Analyze requirements** while labeling evidence and assumptions.
4. **Prioritize risks** by impact, priority, and available UI/API coverage.
5. **Define strategy** for smoke, regression, negative, edge, and exploratory testing.
6. **Design manual cases** and run a focused review/fix cycle.
7. **Define synthetic data** before automation.
8. **Build the framework** with reporting, diagnostics, reusable fixtures, and secure configuration.
9. **Implement incrementally** by approved flow using page objects and shared helpers.
10. **Run and diagnose** each test before changing code.
11. **Add API helpers and tests** with shared token and response handling.
12. **Explore outside automated paths** and record only observed behavior.
13. **Preserve evidence** through reports, traces, screenshots, notes, and AI prompt history.
14. **Report current status honestly**, including unresolved test-data and application-behavior issues.

This workflow is reusable for similar small web/API QA assessments because it separates analysis, design, implementation, execution, debugging, and evidence capture.
