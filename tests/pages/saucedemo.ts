import { expect, Page } from '@playwright/test';

// Page objects for https://www.saucedemo.com (public demo shop).
// The demo users and the password are printed on the login page itself.
export const BASE = 'https://www.saucedemo.com';
export const PASSWORD = 'secret_sauce';

export class LoginPage {
  constructor(private page: Page) {}

  async open() {
    await this.page.goto(BASE);
  }

  async login(user: string, password = PASSWORD) {
    await this.page.getByTestId('username').fill(user);
    await this.page.getByTestId('password').fill(password);
    await this.page.getByTestId('login-button').click();
  }

  error() {
    return this.page.getByTestId('error');
  }
}

export class InventoryPage {
  constructor(private page: Page) {}

  items() {
    return this.page.getByTestId('inventory-item');
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/inventory\.html/);
    await expect(this.items().first()).toBeVisible();
  }

  async addToCart(productName: string) {
    await this.items().filter({ hasText: productName }).getByRole('button', { name: 'Add to cart' }).click();
  }

  cartBadge() {
    return this.page.getByTestId('shopping-cart-badge');
  }

  async sortBy(option: 'az' | 'za' | 'lohi' | 'hilo') {
    await this.page.getByTestId('product-sort-container').selectOption(option);
  }

  async prices(): Promise<number[]> {
    const texts = await this.page.getByTestId('inventory-item-price').allInnerTexts();
    return texts.map((t) => Number(t.replace('$', '')));
  }

  async names(): Promise<string[]> {
    return this.page.getByTestId('inventory-item-name').allInnerTexts();
  }

  async openCart() {
    await this.page.getByTestId('shopping-cart-link').click();
  }
}

export class CheckoutPage {
  constructor(private page: Page) {}

  async fillInfo(first: string, last: string, zip: string) {
    await this.page.getByTestId('firstName').fill(first);
    await this.page.getByTestId('lastName').fill(last);
    await this.page.getByTestId('postalCode').fill(zip);
    await this.page.getByTestId('continue').click();
  }

  async amount(testId: 'subtotal-label' | 'tax-label' | 'total-label'): Promise<number> {
    const text = await this.page.getByTestId(testId).innerText();
    return Number(text.replace(/[^\d.]/g, ''));
  }
}
