import { Page } from '@playwright/test';
import { uniqueName } from '../foundation/generators';
import { State } from '../foundation/state';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { LoginPage } from '../pages/LoginPage';
import { ProductsPage } from '../pages/ProductsPage';

// One line of a workflow JSON
export interface Step {
  step: string;
  keyword: string;
  data?: string[]; // keys from the input data file
  expected?: string; // key from the expected data file
  state?: string; // key to read from generated state
  save?: string; // key to write into generated state
  continueOnFailure?: boolean;
}

export interface Context {
  page: Page;
  input: Record<string, any>;
  expected: Record<string, any>;
  state: State;
}

// Values resolved for one step, ready to use
interface Args {
  data: any[];
  expected: any;
  state: any;
}

// A keyword may return a value; the step runner saves it if the step has "save"
type Keyword = (ctx: Context, args: Args) => Promise<unknown>;

export const keywords: Record<string, Keyword> = {
  openApp: (ctx) => new LoginPage(ctx.page).open(),
  login: (ctx, { data }) => new LoginPage(ctx.page).login(data[0], data[1]),
  verifyTitle: (ctx, { expected }) => new ProductsPage(ctx.page).verifyTitle(expected),

  async addProducts(ctx, { data }) {
    const prices: Record<string, string> = {};
    for (const name of data[0]) {
      prices[name] = await new ProductsPage(ctx.page).addProduct(name);
    }
    return prices;
  },

  verifyCartCount: (ctx, { expected }) => new ProductsPage(ctx.page).verifyCartCount(expected),
  openCart: (ctx) => new ProductsPage(ctx.page).openCart(),
  verifyCartItems: (ctx, { expected }) => new CartPage(ctx.page).verifyItems(expected),
  verifySavedItems: (ctx, { state }) => new CartPage(ctx.page).verifyItems(state),

  generateName: async () => uniqueName(),
  enterCustomer: (ctx, { state, data }) =>
    new CheckoutPage(ctx.page).enterCustomer(state, data[0], data[1]),
  verifyTotal: (ctx, { expected }) => new CheckoutPage(ctx.page).verifyTotal(expected),
  finishOrder: (ctx) => new CheckoutPage(ctx.page).finish(),
  verifySuccess: (ctx, { expected }) => new CheckoutPage(ctx.page).verifySuccess(expected),
};

function lookup(file: Record<string, any>, key: string, fileType: string) {
  if (file[key] === undefined) throw new Error(`Key "${key}" is not in the ${fileType} data file`);
  return file[key];
}

// Checks every keyword name and data key BEFORE the browser does anything
export function validate(steps: Step[], ctx: Context) {
  const saved = new Set<string>();
  for (const s of steps) {
    if (!keywords[s.keyword]) throw new Error(`Unknown keyword "${s.keyword}" in step "${s.step}"`);
    s.data?.forEach((key) => lookup(ctx.input, key, 'input'));
    if (s.expected) lookup(ctx.expected, s.expected, 'expected');
    if (s.state && !saved.has(s.state)) {
      throw new Error(`"${s.state}" is read in step "${s.step}" before any step saves it`);
    }
    if (s.save) saved.add(s.save);
  }
}

export async function runKeyword(step: Step, ctx: Context) {
  return keywords[step.keyword](ctx, {
    data: (step.data ?? []).map((key) => lookup(ctx.input, key, 'input')),
    expected: step.expected ? lookup(ctx.expected, step.expected, 'expected') : undefined,
    state: step.state ? ctx.state.get(step.state) : undefined,
  });
}
