import path from 'path';
import { Context, runKeyword, Step, validate } from '../keywords/adapters';
import { Report } from './report';

// Executes steps in order and tracks the outcome of each one
export async function runSteps(steps: Step[], ctx: Context, report: Report, folder: string) {
  validate(steps, ctx);
  let stop = false;

  for (const [index, step] of steps.entries()) {
    const result = { step: step.step, keyword: step.keyword };

    if (stop) {
      report.add({ ...result, status: 'NOT_RUN', durationMs: 0 });
      continue;
    }

    const start = Date.now();
    try {
      const value = await runKeyword(step, ctx);
      if (step.save) ctx.state.save(step.save, value);
      report.add({ ...result, status: 'PASS', durationMs: Date.now() - start });
    } catch (error) {
      const screenshot = path.join(folder, `step-${index + 1}.png`);
      await ctx.page.screenshot({ path: screenshot });
      const message = (error as Error).message.replace(/\u001b\[\d+m/g, ''); // remove colour codes
      report.add({
        ...result,
        status: 'FAIL',
        durationMs: Date.now() - start,
        error: message.split('\n').filter((l) => /Error|Expected|Received|Missing|saved|not/.test(l)).slice(0, 3).join(' | '),
        screenshot,
      });
      if (!step.continueOnFailure) stop = true;
    }
  }
}
