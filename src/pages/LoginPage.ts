import { Page } from '@playwright/test';
import { click, fill } from '../foundation/actions';

export class LoginPage {
  constructor(private page: Page) {}

  async open() {
    await this.page.goto('/');
  }

  async login(username: string, password: string) {
    await fill(this.page, 'login.username', username);
    await fill(this.page, 'login.password', password);
    await click(this.page, 'login.button');
  }
}
