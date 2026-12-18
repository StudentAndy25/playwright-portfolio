import { test, expect } from '@playwright/test';
import { LoginPage, InventoryPage } from '../pages/saucedemo';

// saucedemo has special users with built-in bugs. These tests document them.
// They are marked test.fail(): green while the bug exists, red the day it is fixed,
// which tells you it is time to retest and remove the marker.

test('problem_user: every product should have its own image', async ({ page }) => {
  test.fail(true, 'Known bug: problem_user sees the same image for all products');
  const login = new LoginPage(page);
  await login.open();
  await login.login('problem_user');
  const sources = await page.locator('.inventory_item_img img').evaluateAll((imgs) =>
    imgs.map((i) => (i as HTMLImageElement).src),
  );
  expect(new Set(sources).size, 'All product images are the same').toBe(sources.length);
});

test('problem_user: sorting by price should change the order', async ({ page }) => {
  test.fail(true, 'Known bug: sorting does nothing for problem_user');
  const login = new LoginPage(page);
  await login.open();
  await login.login('problem_user');
  const shop = new InventoryPage(page);
  await shop.sortBy('lohi');
  const prices = await shop.prices();
  expect(prices).toEqual([...prices].sort((a, b) => a - b));
});
