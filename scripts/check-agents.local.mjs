// Repo-specific checks for js-fundamentals, loaded by check-agents.mjs (shared, keep it identical).
// Turns AGENTS.md "Coding standards" rules into errors so agents get told, not just asked.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const required = [];

const SOURCE = /\.(js|ts|mjs)$/;
const SPECIFIER = /(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+)['"](\.{1,2}\/[^'"]+)['"]/gm;

function walk(root, dir, out = []) {
  for (const e of readdirSync(join(root, dir), { withFileTypes: true })) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) walk(root, rel, out);
    else if (SOURCE.test(e.name)) out.push(rel);
  }
  return out;
}

export function check({ root, fail }) {
  for (const file of walk(root, 'src')) {
    const text = readFileSync(join(root, file), 'utf8');
    for (const [, spec] of text.matchAll(SPECIFIER)) {
      if (!spec.endsWith('.js'))
        fail(file, `relative import '${spec}' must end in .js (AGENTS.md Coding standards)`);
    }
  }
}
