import { Locator, Page } from '@playwright/test';
import locators from '../../config/locators.json';

// A wrong locator name in a page object fails "npm run typecheck"
export type LocatorName = keyof typeof locators;

// Shared locator lookup: tries the primary selector, then the fallbacks
export async function find(page: Page, name: LocatorName): Promise<Locator> {
  const selectors = locators[name];

  const all = selectors.map((s) => page.locator(s));
  const any = all.reduce((a, b) => a.or(b));
  try {
    await any.first().waitFor();
  } catch {
    throw new Error(`Missing locator: "${name}" not found. Tried: ${selectors.join(' | ')}`);
  }

  for (const locator of all) {
    if (await locator.first().isVisible()) return locator;
  }
  return any;
}

// Common actions used by all page objects
export async function click(page: Page, name: LocatorName) {
  await (await find(page, name)).click();
}

export async function fill(page: Page, name: LocatorName, value: string) {
  await (await find(page, name)).fill(value);
}
