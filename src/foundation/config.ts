import { readJson } from './files';

// Configuration helper: config.json, with an optional URL override
const config = readJson('config/config.json');

export const settings = {
  baseUrl: process.env.BASE_URL || config.baseUrl,
  headless: config.headless as boolean,
  timeout: config.timeout as number,
};
