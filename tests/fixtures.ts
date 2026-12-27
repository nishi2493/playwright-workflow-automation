import { test as base } from '@playwright/test';
import { readJson } from '../src/foundation/files';
import { State } from '../src/foundation/state';
import { Context, Step } from '../src/keywords/adapters';

export interface Scenario {
  name: string;
  workflows: string[];
  input: string;
  expected: string;
  expectedFailure?: { step: string; error: string }; // for negative scenarios
}

// Fixture: prepares browser page, data and state for a scenario
export const test = base.extend<{
  setup: (scenario: Scenario) => { steps: Step[]; ctx: Context };
}>({
  setup: async ({ page }, use) => {
    await use((scenario) => ({
      steps: scenario.workflows.flatMap((w) => readJson(`workflows/${w}.json`)),
      ctx: {
        page,
        input: readJson(`data/input/${scenario.input}.json`),
        expected: readJson(`data/expected/${scenario.expected}.json`),
        state: new State(`data/state/${scenario.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.json`),
      },
    }));
  },
});
