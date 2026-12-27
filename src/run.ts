import fs from 'fs';
import { chromium } from 'playwright';
import { runWorkflow } from './engine';
import { log } from './logger';

function readJson(path: string) {
  return JSON.parse(fs.readFileSync(path, 'utf-8'));
}

async function main() {
  // Files can be changed from the command line: npm start -- <workflow> <expected> <data>
  const [
    workflowFile = 'workflows/checkout.json',
    expectedFile = 'data/expected.json',
    dataFile = 'data/business.json',
  ] = process.argv.slice(2);

  const config = readJson('config/config.json');
  const steps = readJson(workflowFile);
  log('INFO', `Running ${workflowFile}`);

  const browser = await chromium.launch({
    headless: config.headless,
    channel: process.env.BROWSER_CHANNEL, // optional, e.g. "chrome"
  });

  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(config.timeout);

    const failed = await runWorkflow(
      {
        page,
        baseUrl: process.env.BASE_URL || config.baseUrl,
        timeout: config.timeout,
        locators: readJson('config/locators.json'),
        data: readJson(dataFile),
        expected: readJson(expectedFile),
      },
      steps,
    );
    process.exitCode = failed > 0 ? 1 : 0;
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  log('FAIL', error.message);
  process.exitCode = 1;
});
