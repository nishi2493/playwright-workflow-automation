import { expect } from '@playwright/test';
import { readJson } from '../src/foundation/files';
import { Report } from '../src/runner/report';
import { runSteps } from '../src/runner/stepRunner';
import { Scenario, test } from './fixtures';

const scenarios: Scenario[] = readJson('scenarios/scenarios.json');

// One test per named scenario
for (const scenario of scenarios) {
  test(scenario.name, async ({ setup }) => {
    const folder = `reports/${scenario.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`;
    const report = new Report(folder, scenario.name);
    const { steps, ctx } = setup(scenario);

    try {
      await runSteps(steps, ctx, report, folder);
    } finally {
      report.save();
    }

    const failed = report.results.filter((r) => r.status === 'FAIL');
    const wanted = scenario.expectedFailure;

    // A negative scenario passes only if exactly the expected step failed
    expect(failed.map((r) => r.step), 'failed steps').toEqual(wanted ? [wanted.step] : []);
    if (wanted) expect(failed[0].error).toContain(wanted.error);
  });
}
