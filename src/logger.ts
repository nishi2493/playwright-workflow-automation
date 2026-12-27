import fs from 'fs';

fs.mkdirSync('reports', { recursive: true });
const LOG_FILE = 'reports/execution.log';
fs.writeFileSync(LOG_FILE, ''); // start a fresh log on every run

// Prints a message on the console and saves it in the log file
export function log(level: 'INFO' | 'PASS' | 'FAIL' | 'SKIP', message: string) {
  const line = `${new Date().toISOString()} [${level}] ${message}`;
  console.log(line);
  fs.appendFileSync(LOG_FILE, line + '\n');
}
