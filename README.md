# QA AI Practical Assessment — Toolshop

## Project Overview

AI-assisted quality engineering assessment for **Practice Software Testing Toolshop**.

**UI:** https://practicesoftwaretesting.com/  
**API:** https://api.practicesoftwaretesting.com  
**API docs:** https://api.practicesoftwaretesting.com/api/documentation

Deliverables completed in this repository:

- Requirement, risk, and test-strategy analysis
- Manual test cases (maximum 8)
- Playwright UI and API automation with smoke/regression tags
- Prism OpenAPI tooling
- Synthetic test-data strategy
- Exploratory testing notes
- AI prompt history and project information
- Execution reports, screenshots, and traces on failure

See `project-info.md` for a full summary of completed work and current status.

## Tech Stack

| Area | Technology |
|------|------------|
| AI tooling | Cursor |
| UI/API automation | Playwright Test 1.62.1 |
| Language | TypeScript |
| API contract tooling | Stoplight Prism CLI 5.14.2 |
| Configuration | dotenv |
| Reporting | Playwright HTML report, screenshots, traces |

## Setup

1. Install dependencies:

```bash
npm install
```

2. Install the Playwright Chromium browser:

```bash
npx playwright install chromium
```

3. Create a local `.env` from `.env.example`:

```bash
copy .env.example .env
```

4. Set required values in `.env`:

```env
UI_BASE_URL=https://practicesoftwaretesting.com
API_BASE_URL=https://api.practicesoftwaretesting.com
TEST_USER_EMAIL=<seeded customer email>
TEST_USER_PASSWORD=<seeded customer password>
TEST_REGISTRATION_PASSWORD=<registration-compliant, non-compromised test password>
```

`.env` is gitignored. Do not commit credentials.

Optional Prism commands from `package.json`:

```bash
npm run prism:mock
npm run prism:proxy
```

## Test Data

- Strategy: `ai-prompts/test-data.md`
- Runtime factories: `test-data/factories.ts`, `test-data/catalog.ts`
- Credentials: environment variables only
- Users and carts use unique run IDs
- Product IDs are resolved from the live catalog at runtime

`TEST_USER_PASSWORD` is used only for the seeded login account. `TEST_REGISTRATION_PASSWORD` is used for synthetic registration and must meet the OpenAPI policy (uppercase, lowercase, number, symbol, minimum eight characters) and must not be rejected as compromised by the hosted API.

## Run Commands

Commands below are taken from `package.json`. Do not invent additional npm scripts.

### Full suite

```bash
npm test
```

Runs all Playwright tests (UI and API projects).

### Smoke

```bash
npm run test:smoke
```

Runs tests tagged `@smoke`.

### Regression

```bash
npm run test:regression
```

Runs tests tagged `@regression`.

### API

```bash
npm run test:api
```

Runs the API project only (`tests/api`).

### UI only

```bash
npm run test:ui
```

Runs the Chromium UI project only (`tests/ui`).

### Typecheck

```bash
npm run typecheck
```

### Open HTML report

```bash
npm run report
```

## Report Location

Configured in `playwright.config.ts`:

| Artifact | Location |
|----------|----------|
| HTML report | `reports/html/` |
| Failure screenshots, traces, and error context | `reports/artifacts/` |

Open the latest HTML report with:

```bash
npm run report
```

## Repository Structure

```text
.
├── ai-prompts/                 # AI prompt history and test-data strategy
├── api/                        # Playwright API helpers (auth, products, cart, invoice)
├── exploratory/                # Observed exploratory testing notes
├── fixtures/                   # Shared Playwright fixtures
├── manual/                     # Manual test cases CSV
├── pages/                      # UI page objects
├── prism/openapi/              # Downloaded OpenAPI contract
├── reports/                    # HTML reports and failure artifacts
├── requirements/               # Application, requirement, risk, and strategy docs
├── scripts/                    # Exploration helpers
├── test-data/                  # Runtime factories and catalog data
├── tests/
│   ├── api/                    # API specs
│   └── ui/                     # UI specs
├── utils/                      # Env, tags, price, catalog flow helpers
├── .env.example
├── package.json
├── playwright.config.ts
├── project-info.md
└── README.md
```

## AI Prompts

| File | Purpose |
|------|---------|
| `ai-prompts/README.md` | Index for AI documentation |
| `ai-prompts/ai-work-history.md` | Prompt, output, validation, changes, and results per major task |
| `ai-prompts/test-data.md` | Synthetic reusable test-data strategy |

## Execution Evidence

Evidence produced during this assessment:

| Evidence | Location |
|----------|----------|
| Playwright HTML reports | `reports/html/` |
| Screenshots, traces, error context | `reports/artifacts/` |
| Manual cases | `manual/manual-test-cases.csv` |
| Exploratory observations | `exploratory/exploratory-testing-notes.md` |
| Requirement and risk analysis | `requirements/` |
| AI work and validation record | `ai-prompts/ai-work-history.md` |
| Project summary | `project-info.md` |

Current recorded automation status is summarized in `project-info.md` and `ai-prompts/ai-work-history.md`. Failures and blockers are retained as evidence rather than omitted.
