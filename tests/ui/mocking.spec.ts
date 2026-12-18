import { test, expect } from '@playwright/test';

// Network mocking with page.route: control what the API returns and check how the page reacts.
// Demo app from the Playwright team: it loads a list of fruits from /api/v1/fruits.
const APP = 'https://demo.playwright.dev/api-mocking';
const API = '*/**/api/v1/fruits';

test('shows data from a fully mocked API response', async ({ page }) => {
  await page.route(API, (route) =>
    route.fulfill({ json: [{ name: 'Cloudberry', id: 1 }, { name: 'Lingonberry', id: 2 }] }),
  );
  await page.goto(APP);
  await expect(page.getByText('Cloudberry')).toBeVisible();
  await expect(page.getByText('Lingonberry')).toBeVisible();
});

test('adds one item to the real API response', async ({ page }) => {
  await page.route(API, async (route) => {
    const response = await route.fetch(); // the real response from the server
    const json = await response.json();
    json.push({ name: 'Mocked fruit', id: 999 });
    await route.fulfill({ response, json });
  });
  await page.goto(APP);
  await expect(page.getByText('Mocked fruit')).toBeVisible();
});

test('empty list from the API: no fruits are shown and the page does not crash', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(API, (route) => route.fulfill({ json: [] }));
  await page.goto(APP);
  await expect(page.getByRole('listitem')).toHaveCount(0);
  expect(errors).toEqual([]);
});
