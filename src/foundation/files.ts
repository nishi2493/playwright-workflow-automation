import fs from 'fs';
import path from 'path';

export function readJson(file: string) {
  return JSON.parse(fs.readFileSync(file, 'utf-8'));
}

export function writeJson(file: string, content: unknown) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(content, null, 2));
}
