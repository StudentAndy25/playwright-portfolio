# Playwright test automation portfolio

End-to-end and API tests written with [Playwright](https://playwright.dev/) and TypeScript, against public practice sites. Built by Andreas Persson, software testing student at EC Utbildning.

The tests run in **Chromium, Firefox and a mobile viewport** (Pixel 7). GitHub Actions runs them on every push.

## What is tested

| File | Technique | What it checks |
|---|---|---|
| `tests/ui/login.spec.ts` | Page Object Model, data-driven tests | Valid login, four negative cases with the right error, protected pages, logout and back button |
| `tests/ui/shop.spec.ts` | Business logic | Sorting by price and name, cart badge survives reload, checkout total = prices + tax, required fields |
| `tests/ui/known-bugs.spec.ts` | Regression tests with `test.fail` | Documents known bugs. The test turns red when a bug is fixed, as a reminder to retest |
| `tests/ui/mocking.spec.ts` | Network mocking (`page.route`) | Fully mocked response, real response with an added item, empty list without crashing |
| `tests/ui/accessibility.spec.ts` | Accessibility (axe-core, WCAG 2 A/AA) | No critical problems on the login page and the product list. Full results attached to the report |
| `tests/api/booking.spec.ts` | API testing (`request`) | Create, read, update and delete a booking; 403 without token; no token with wrong password |

Sites used:
- [Sauce Demo](https://www.saucedemo.com): demo shop with built-in buggy users
- [Playwright API mocking demo](https://demo.playwright.dev/api-mocking)
- [Restful Booker](https://restful-booker.herokuapp.com): practice REST API

The demo credentials in the tests are published by these sites themselves.

## Run the tests

```bash
npm ci
npx playwright install
npx playwright test               # all tests, all browsers
npx playwright test --project=chromium
npx playwright test tests/api     # only API tests
npx playwright show-report
```

## Structure

```
tests/
  pages/       Page objects (selectors and actions in one place)
  ui/          Browser tests
  api/         API tests
playwright.config.ts   Browsers, test id attribute, retries in CI
.github/workflows/     GitHub Actions
```

## What I practised

- Finding elements by role and test id instead of fragile CSS
- Keeping selectors in page objects so a UI change is fixed in one place
- Data-driven tests for negative cases
- Mocking the network to test error handling without a backend
- Marking known bugs so the suite stays green but still tells you when something changes
- Running the same suite in several browsers and in CI
