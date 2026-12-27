import { readJson, writeJson } from './files';

// Generated State JSON: values created in one step and reused by later steps.
// This is test context only, not the application database.
export class State {
  private values: Record<string, any> = {};

  constructor(private file: string) {
    writeJson(file, this.values); // every scenario starts clean
  }

  save(key: string, value: unknown) {
    this.values[key] = value;
    writeJson(this.file, this.values);
  }

  get(key: string) {
    const value = readJson(this.file)[key];
    if (value === undefined) throw new Error(`"${key}" was not saved by an earlier step`);
    return value;
  }
}
