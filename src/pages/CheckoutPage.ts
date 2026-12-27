import { expect, Page } from '@playwright/test';
import { click, fill, find } from '../foundation/actions';

export class CheckoutPage {
  constructor(private page: Page) {}

  async enterCustomer(firstName: string, lastName: string, postalCode: string) {
    await click(this.page, 'cart.checkout');
    await fill(this.page, 'checkout.firstName', firstName);
    await fill(this.page, 'checkout.lastName', lastName);
    await fill(this.page, 'checkout.postalCode', postalCode);
    await click(this.page, 'checkout.continue');
  }

  async verifyTotal(expected: string) {
    await expect(await find(this.page, 'checkout.total')).toHaveText(expected);
  }

  async finish() {
    await click(this.page, 'checkout.finish');
  }

  async verifySuccess(expected: string) {
    await expect(await find(this.page, 'checkout.success')).toHaveText(expected);
  }
}
