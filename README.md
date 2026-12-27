# Playwright Workflow Automation

Data-driven workflows, reusable keywords and persistent test context, built with Playwright + TypeScript.
Application under test: [Sauce Demo](https://www.saucedemo.com).

## Architecture

```mermaid
flowchart TD
  S["1. Scenario & Workflow JSON"] --> T["2. Test Specs & Fixtures"]
  T --> K["3. Keyword Adapters"]
  K --> R["4. Step Runner"]
  R --> P["5. Page Objects"]
  P --> PW["6. Playwright"]
  PW --> A["7. Application Under Test"]
  I[("Input / Expected JSON")] --> T
  G[("Generated State JSON")] <--> K
  R --> REP["Reports: PASS / FAIL / NOT_RUN, JSON, CSV, log, screenshots"]
```

## Setup and run

Requires Node.js 20 or later.

```bash
npm install
npx playwright install chromium
npm test        # 1 business + 2 negative scenarios, all should pass
npm run report  # HTML report
```

## Design principles

- **Intent separate from UI mechanics:** JSON says what to do; page objects and locators say how.
- **Validate before acting:** keywords, data keys and state keys are checked before the first UI action; locator names are type-checked.
- **Explicit reuse:** a step must name `save` or `state` to share a value.
- **Surface failures:** every failure is logged with expected and actual values.

## Structure

| Layer | Location |
|---|---|
| Scenarios and workflows | `scenarios/`, `workflows/` |
| Specs and fixtures | `tests/` |
| Keyword adapters | `src/keywords/` |
| Step runner and reporting | `src/runner/` |
| Page objects | `src/pages/` |
| Reusable foundation (actions, locators, generator, config, state) | `src/foundation/`, `config/` |
| Input, expected and generated data | `data/input`, `data/expected`, `data/state` |

## Shared test context

The `add-to-cart` workflow saves the prices it saw into `data/state/`, and the next workflow, `checkout`, reads them back.
`generateName` creates a unique customer name that `enterCustomer` reuses.

## Failure handling

- Keywords and data keys are validated before any UI action.
- A failed step is marked `FAIL` with a screenshot; later steps are `NOT_RUN` unless the step has `continueOnFailure`.
- Reports are written to `reports/<scenario>/`.

## Scope

File upload utilities are not included because the application has no upload feature.
