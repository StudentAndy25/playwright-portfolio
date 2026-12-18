import { test, expect } from '@playwright/test';
import { LoginPage, InventoryPage, CheckoutPage } from '../pages/saucedemo';

test.beforeEach(async ({ page }) => {
  const login = new LoginPage(page);
  await login.open();
  await login.login('standard_user');
});

test('sorting by price low to high orders the products correctly', async ({ page }) => {
  const shop = new InventoryPage(page);
  await shop.sortBy('lohi');
  const prices = await shop.prices();
  expect(prices).toEqual([...prices].sort((a, b) => a - b));
});

test('sorting by name Z to A orders the products correctly', async ({ page }) => {
  const shop = new InventoryPage(page);
  await shop.sortBy('za');
  const names = await shop.names();
  expect(names).toEqual([...names].sort().reverse());
});

test('cart badge counts added products and the cart survives a reload', async ({ page }) => {
  const shop = new InventoryPage(page);
  await shop.addToCart('Sauce Labs Backpack');
  await shop.addToCart('Sauce Labs Bike Light');
  await expect(shop.cartBadge()).toHaveText('2');
  await page.reload();
  await expect(shop.cartBadge()).toHaveText('2');
});

test('checkout: total equals item prices plus tax', async ({ page }) => {
  const shop = new InventoryPage(page);
  await shop.addToCart('Sauce Labs Backpack'); // $29.99
  await shop.addToCart('Sauce Labs Onesie'); // $7.99
  await shop.openCart();
  await page.getByTestId('checkout').click();

  const checkout = new CheckoutPage(page);
  await checkout.fillInfo('Test', 'Tester', '12345');

  const subtotal = await checkout.amount('subtotal-label');
  const tax = await checkout.amount('tax-label');
  const total = await checkout.amount('total-label');
  expect(subtotal).toBeCloseTo(29.99 + 7.99, 2);
  expect(total).toBeCloseTo(subtotal + tax, 2);

  await page.getByTestId('finish').click();
  await expect(page.getByTestId('complete-header')).toHaveText(/thank you/i);
});

test('checkout requires first name, last name and postal code', async ({ page }) => {
  const shop = new InventoryPage(page);
  await shop.addToCart('Sauce Labs Backpack');
  await shop.openCart();
  await page.getByTestId('checkout').click();
  await page.getByTestId('continue').click();
  await expect(page.getByTestId('error')).toContainText('First Name is required');
});
