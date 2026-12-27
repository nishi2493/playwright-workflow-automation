import { expect, Page } from '@playwright/test';
import { click, find } from '../foundation/actions';

export class ProductsPage {
  constructor(private page: Page) {}

  async verifyTitle(expected: string) {
    await expect(await find(this.page, 'header.title')).toHaveText(expected);
  }

  // Adds a product and returns the price shown on its card
  async addProduct(productName: string) {
    const cards = await find(this.page, 'product.card');
    const card = cards.filter({ hasText: productName });
    const price = await card.locator((await find(this.page, 'product.price'))).innerText();
    await card.getByRole('button', { name: 'Add to cart' }).click();
    return price;
  }

  async verifyCartCount(expected: string) {
    await expect(await find(this.page, 'header.cartBadge')).toHaveText(expected);
  }

  async openCart() {
    await click(this.page, 'header.cartLink');
  }
}
