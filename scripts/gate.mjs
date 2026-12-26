#!/usr/bin/env node
// Quality gate that knows unfinished topics are normal (docs/adr/0001).
// Status per topic folder comes from docs/TRACKER.md: `done` blocks, `wip` only reports.
// A topic is a folder src/<group>/<topic>/ that directly holds .ts files.
// Usage: node scripts/gate.mjs check | typecheck | test
//   check      tracker rows point at real topic folders with a valid status; warns on unlisted folders
//   typecheck  tsc on the library, the playground and every done topic (wip topics are skipped)
//   test       vitest on done topics (must pass), then on wip topics (report only)
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const STATUSES = new Set(['done', 'wip']);
const CODE = /\.ts$/;
const TEST = /\.test\.ts$/;
const PLAIN = /^(?!.*\.(test|demo)\.ts$).*\.ts$/;

function trackerRows() {
  const rows = [];
  const text = readFileSync(join(root, 'docs/TRACKER.md'), 'utf8');
  for (const line of text.split('\n')) {
    const cells = line.split('|').map((c) => c.trim());
    const folder = cells[2]?.match(/^`(src\/[^`]+)`$/)?.[1];
    if (folder) rows.push({ folder, status: cells[3] ?? '' });
  }
  return rows;
}

/** Topic folders (src/<group>/<topic>) that directly contain .ts files, with those files. */
function topicFolders() {
  const found = new Map();
  for (const g of readdirSync(join(root, 'src'), { withFileTypes: true })) {
    if (!g.isDirectory()) continue;
    for (const t of readdirSync(join(root, 'src', g.name), { withFileTypes: true })) {
      if (!t.isDirectory()) continue;
      const dir = `src/${g.name}/${t.name}`;
      const files = readdirSync(join(root, dir))
        .filter((f) => CODE.test(f))
        .map((f) => `${dir}/${f}`);
      if (files.length) found.set(dir, files);
    }
  }
  return found;
}

function classify() {
  const errors = [];
  const warnings = [];
  const folders = topicFolders();
  const status = new Map();
  const rows = trackerRows();
  // The status rows stay in git after the Learning switch-over (docs/adr/0005): without them every
  // folder would count as wip and no test would block.
  if (!rows.length)
    errors.push(
      'docs/TRACKER.md has no status rows; the gate needs them to know which tests block'
    );
  for (const { folder, status: s } of rows) {
    if (!STATUSES.has(s))
      errors.push(`docs/TRACKER.md: ${folder} has status "${s}"; use done or wip`);
    else if (!folders.has(folder)) errors.push(`docs/TRACKER.md: ${folder} has no .ts files`);
    else if (status.has(folder)) errors.push(`docs/TRACKER.md: ${folder} is listed twice`);
    else if (s === 'done' && !folders.get(folder).some((f) => TEST.test(f)))
      errors.push(`docs/TRACKER.md: ${folder} is done but has no tests; add tests or mark it wip`);
    else status.set(folder, s);
  }
  for (const folder of folders.keys()) {
    if (!status.has(folder)) {
      warnings.push(`${folder} is not in docs/TRACKER.md; treated as wip`);
      status.set(folder, 'wip');
    }
  }
  const pick = (s, re) =>
    [...folders]
      .filter(([f]) => status.get(f) === s)
      .flatMap(([, files]) => files.filter((x) => re.test(x)));
  return { errors, warnings, status, pick };
}

const run = (cmd, args) => spawnSync(cmd, args, { cwd: root, stdio: 'inherit' }).status === 0;
const mode = process.argv[2];
const { errors, warnings, status, pick } = classify();
for (const w of warnings) console.warn(`gate: warning: ${w}`);
if (errors.length) {
  console.error(`gate: ${errors.length} problem(s)\n  ${errors.join('\n  ')}`);
  process.exit(1);
}
const count = (s) => [...status.values()].filter((v) => v === s).length;

if (mode === 'check') {
  console.log(`gate: ok (${count('done')} done, ${count('wip')} wip)`);
} else if (mode === 'typecheck') {
  // Generated tsconfigs narrow the library and playground programs to the done topics.
  const cacheDir = join(root, 'node_modules/.cache/gate');
  mkdirSync(cacheDir, { recursive: true });
  const rel = (p) => relative(cacheDir, join(root, p));
  const write = (name, base, include, exclude) => {
    const file = join(cacheDir, name);
    writeFileSync(
      file,
      JSON.stringify({ extends: rel(base), include, ...(exclude && { exclude }) }, null, 2)
    );
    return file;
  };
  // The barrel imports every topic, so it is only checked when nothing is wip.
  const lib = write(
    'tsconfig.lib.json',
    'tsconfig.json',
    count('wip') ? pick('done', PLAIN).map(rel) : [rel('src')]
  );
  const pg = write(
    'tsconfig.playground.json',
    'playground/tsconfig.json',
    [rel('playground/**/*.ts'), rel('playground/**/*.tsx'), ...pick('done', CODE).map(rel)],
    []
  );
  console.log(`gate: typecheck library + playground + ${count('done')} done topic(s); wip skipped`);
  const ok = run('pnpm', ['exec', 'tsc', '--noEmit', '-p', lib]);
  process.exit(run('pnpm', ['exec', 'tsc', '--noEmit', '-p', pg]) && ok ? 0 : 1);
} else if (mode === 'test') {
  const done = pick('done', TEST);
  const wip = pick('wip', TEST);
  console.log(`gate: tests for done topics (${done.length} files, blocking)`);
  const ok = done.length === 0 || run('pnpm', ['exec', 'vitest', 'run', ...done]);
  if (wip.length) {
    console.log(`\ngate: tests for wip topics (${wip.length} files, report only)`);
    run('pnpm', ['exec', 'vitest', 'run', '--reporter=dot', ...wip]);
  }
  if (!ok) console.error('\ngate: a done topic fails its tests. Fix it or set it back to wip.');
  process.exit(ok ? 0 : 1);
} else {
  console.error('usage: gate.mjs check | typecheck | test');
  process.exit(2);
}
