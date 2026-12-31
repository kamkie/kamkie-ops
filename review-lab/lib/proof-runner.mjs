// Runs one proof against one source folder in its own process.
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [proof, root] = process.argv.slice(2);
const { checks } = await import(pathToFileURL(resolve(proof)).href);
const load = (path) => import(pathToFileURL(join(resolve(root), path)).href);

const results = {};
for (const [name, check] of Object.entries(checks)) {
  try {
    await check(load);
    results[name] = null;
  } catch (error) {
    results[name] = String(error?.message ?? error);
  }
}
process.stdout.write(`\nPROOF ${JSON.stringify(results)}\n`, () => process.exit(0));
