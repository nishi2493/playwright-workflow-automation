import { Page } from 'playwright';

// Everything a keyword may need
export interface Context {
  page: Page;
  baseUrl: string;
  timeout: number;
  locators: Record<string, string[]>;
  data: Record<string, any>;
  expected: Record<string, any>;
}

// One line of the workflow JSON
export interface Step {
  step: string;
  keyword: string;
  locator?: string;
  dataKey?: string;
  expectedKey?: string;
  continueOnFailure?: boolean;
}

// Tries each selector for a locator name and returns the first one found
async function findElement(ctx: Context, name = '') {
  const selectors = ctx.locators[name];
  if (!selectors) {
    throw new Error(`Missing locator: "${name}" is not in locators.json`);
  }

  // wait until any one of the selectors is visible
  try {
    await ctx.page.locator(selectors.join(', ')).first().waitFor({ timeout: ctx.timeout });
  } catch {
    throw new Error(`Missing locator: "${name}" not found on page. Tried: ${selectors.join(' | ')}`);
  }

  for (const selector of selectors) {
    const element = ctx.page.locator(selector);
    if (await element.first().isVisible()) return element;
  }
  throw new Error(`Missing locator: "${name}" disappeared from page`);
}

// Reads a value from a data file and fails clearly if the key is wrong
function getValue(file: Record<string, any>, key = '') {
  if (file[key] === undefined) throw new Error(`Key "${key}" is not in the data file`);
  return file[key];
}

function compare(actual: unknown, expected: unknown) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(
      `Validation failed: expected ${JSON.stringify(expected)} but got ${JSON.stringify(actual)}`,
    );
  }
}

// Reusable keywords. To add a new one, add a function here.
export const keywords: Record<string, (ctx: Context, step: Step) => Promise<void>> = {
  async open(ctx) {
    await ctx.page.goto(ctx.baseUrl);
  },

  async click(ctx, step) {
    const element = await findElement(ctx, step.locator);
    await element.click();
  },

  async type(ctx, step) {
    const value = getValue(ctx.data, step.dataKey);
    const element = await findElement(ctx, step.locator);
    await element.fill(value);
  },

  async verifyText(ctx, step) {
    const expected = getValue(ctx.expected, step.expectedKey);
    const element = await findElement(ctx, step.locator);
    const actual = (await element.innerText()).trim();
    compare(actual, expected);
  },

  async verifyList(ctx, step) {
    const expected = getValue(ctx.expected, step.expectedKey);
    const elements = await findElement(ctx, step.locator);
    const actual = await elements.allInnerTexts();
    compare(actual, expected);
  },
};
