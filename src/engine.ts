import { Context, Step, keywords } from './keywords';
import { log } from './logger';

// Runs the workflow steps one by one and returns the number of failed steps
export async function runWorkflow(ctx: Context, steps: Step[]): Promise<number> {
  let passed = 0;
  let failed = 0;
  let stop = false;

  for (const [index, step] of steps.entries()) {
    const title = `Step ${index + 1}: ${step.step}`;

    if (stop) {
      log('SKIP', title);
      continue;
    }

    log('INFO', `${title} (keyword: ${step.keyword})`);
    try {
      const keyword = keywords[step.keyword];
      if (!keyword) throw new Error(`Unknown keyword: "${step.keyword}"`);

      await keyword(ctx, step);
      passed++;
      log('PASS', title);
    } catch (error) {
      failed++;
      log('FAIL', `${title} -> ${(error as Error).message}`);
      await ctx.page.screenshot({ path: `reports/step-${index + 1}.png` });

      // stop the run unless the step says it is safe to continue
      if (!step.continueOnFailure) stop = true;
    }
  }

  const skipped = steps.length - passed - failed;
  log('INFO', `Result: ${passed} passed, ${failed} failed, ${skipped} skipped`);
  return failed;
}
