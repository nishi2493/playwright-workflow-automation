import fs from 'fs';
import path from 'path';
import { writeJson } from '../foundation/files';

export interface StepResult {
  step: string;
  keyword: string;
  status: 'PASS' | 'FAIL' | 'NOT_RUN';
  durationMs: number;
  error?: string;
  screenshot?: string;
}

export class Report {
  results: StepResult[] = [];

  constructor(private folder: string, private scenario: string) {
    fs.rmSync(folder, { recursive: true, force: true });
    fs.mkdirSync(folder, { recursive: true });
  }

  log(message: string) {
    const line = `${new Date().toISOString()} ${message}`;
    console.log(line);
    fs.appendFileSync(path.join(this.folder, 'execution.log'), line + '\n');
  }

  add(result: StepResult) {
    this.results.push(result);
    this.log(`[${result.status}] ${result.step}${result.error ? ' -> ' + result.error : ''}`);
  }

  // Writes execution.json and a CSV that opens in Excel
  save() {
    writeJson(path.join(this.folder, 'execution.json'), {
      scenario: this.scenario,
      steps: this.results,
    });
    const rows = this.results.map((r) =>
      [r.step, r.keyword, r.status, r.durationMs, r.error ?? '']
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(','),
    );
    fs.writeFileSync(
      path.join(this.folder, 'results.csv'),
      ['Step,Keyword,Status,DurationMs,Error', ...rows].join('\n'),
    );
  }
}
