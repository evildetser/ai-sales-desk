import { readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const IMPORT = /^import [^;]* from '(\.[^']+)';\n/gm;

/**
 * n8n Code nodes cannot import local files, so each node gets the modules it needs as plain text.
 * Supports what this project uses: relative imports and named exports.
 */
export function bundleStep(path) {
  const [module, step] = path.split('/');
  const seen = new Set();
  const parts = [];

  function add(file) {
    if (seen.has(file)) return;
    seen.add(file);
    const source = readFileSync(file, 'utf8');
    for (const [, path] of source.matchAll(IMPORT)) add(resolve(dirname(file), path));

    const body = source
      .replace(IMPORT, '')
      .replace(/^export /gm, '')
      .trim();
    parts.push(`// --- ${relative(ROOT, file)} ---\n${body}`);
  }

  add(join(ROOT, 'modules', module, 'steps', `${step}.js`));
  return parts.join('\n\n');
}
