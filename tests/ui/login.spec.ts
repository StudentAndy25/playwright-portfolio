import { test, expect } from '@playwright/test';
import { LoginPage, InventoryPage, BASE } from '../pages/saucedemo';

test.describe('Login', () => {
  test('standard user can log in', async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login('standard_user');
    await new InventoryPage(page).expectLoaded();
  });

  // Data-driven: each row is one negative case with the error the user should see.
  const negative = [
    { name: 'locked out user', user: 'locked_out_user', password: undefined, error: /locked out/i },
    { name: 'wrong password', user: 'standard_user', password: 'wrong', error: /do not match/i },
    { name: 'empty username', user: '', password: undefined, error: /Username is required/i },
    { name: 'empty password', user: 'standard_user', password: '', error: /Password is required/i },
  ];

  for (const c of negative) {
    test(`shows an error for ${c.name}`, async ({ page }) => {
      const login = new LoginPage(page);
      await login.open();
      await login.login(c.user, c.password);
      await expect(login.error()).toHaveText(c.error);
      await expect(page).toHaveURL(`${BASE}/`);
    });
  }

  test('protected page redirects to login when not logged in', async ({ page }) => {
    await page.goto(`${BASE}/inventory.html`);
    await expect(new LoginPage(page).error()).toContainText('only access');
  });

  test('logout ends the session (back button does not show the shop)', async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login('standard_user');
    await page.getByRole('button', { name: 'Open Menu' }).click();
    await page.getByTestId('logout-sidebar-link').click();
    await page.goBack();
    await expect(page.getByTestId('inventory-item')).toHaveCount(0);
  });
});
