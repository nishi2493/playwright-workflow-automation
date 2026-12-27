import { expect, Page } from '@playwright/test';
import { find } from '../foundation/actions';

export class CartPage {
  constructor(private page: Page) {}

  async verifyItems(prices: Record<string, string>) {
    await expect(await find(this.page, 'product.name')).toHaveText(Object.keys(prices));
    await expect(await find(this.page, 'product.price')).toHaveText(Object.values(prices));
  }
}
