import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { allWorkflows } from '../modules/index.js';

const checkOnly = process.argv.includes('--check');
let outdated = 0;

for (const [name, workflow] of Object.entries(allWorkflows())) {
  const file = fileURLToPath(new URL(`../workflows/${name}.json`, import.meta.url));
  const json = `${JSON.stringify(workflow, null, 2)}\n`;

  if (!checkOnly) {
    writeFileSync(file, json);
    console.log(`Built workflows/${name}.json`);
  } else if (!existsSync(file) || readFileSync(file, 'utf8') !== json) {
    console.error(`workflows/${name}.json is out of date. Run: npm run build`);
    outdated += 1;
  }
}

if (checkOnly && !outdated) console.log('All workflow files are up to date.');
process.exit(outdated ? 1 : 0);
