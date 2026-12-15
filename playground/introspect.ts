/**
 * The no-demo fallback: makes a brand-new file usable on the page with zero extra work.
 *
 * This is what makes the "anything I create shows up" promise literally true — without it,
 * a topic with no .demo.ts sidecar would be a dead sidebar entry.
 */

export type ExportKind = 'function' | 'async' | 'generator' | 'iterable' | 'value';

export interface ExportEntry {
  key: string;
  display: string;
  /** Other names the same object is exported under, e.g. ["default"]. */
  aliases: string[];
  kind: ExportKind;
  params: string[];
  variadic: boolean;
  value: unknown;
}

function kindOf(v: unknown): ExportKind {
  if (typeof v === 'function') {
    const n = v.constructor?.name;
    if (n === 'GeneratorFunction' || n === 'AsyncGeneratorFunction') return 'generator';
    if (n === 'AsyncFunction') return 'async';
    return 'function';
  }
  if (v != null && typeof v === 'object' && Symbol.iterator in (v as object)) return 'iterable';
  return 'value';
}

/**
 * Parameter names off the transpiled source.
 *
 * A naive /\(([^)]*)\)/ breaks on deepClone, whose signature is
 * `deepClone(value, cache = new WeakMap())` — the inner parens truncate the capture.
 * So scan by paren depth instead, and degrade to arg0..argN on any parse failure.
 */
function paramsOf(fn: unknown): { params: string[]; variadic: boolean } {
  if (typeof fn !== 'function') return { params: [], variadic: false };
  const fallback = {
    params: Array.from({ length: fn.length }, (_, i) => `arg${i}`),
    variadic: false,
  };
  try {
    const src = String(fn);
    const open = src.indexOf('(');
    if (open === -1) return fallback;
    let depth = 0;
    let close = -1;
    for (let i = open; i < src.length; i++) {
      if (src[i] === '(') depth++;
      else if (src[i] === ')' && --depth === 0) {
        close = i;
        break;
      }
    }
    if (close === -1) return fallback;

    const inner = src.slice(open + 1, close);
    // Split on top-level commas only — default values can contain their own commas.
    const parts: string[] = [];
    let buf = '';
    let d = 0;
    for (const ch of inner) {
      if ('([{'.includes(ch)) d++;
      else if (')]}'.includes(ch)) d--;
      if (ch === ',' && d === 0) {
        parts.push(buf);
        buf = '';
      } else buf += ch;
    }
    if (buf.trim()) parts.push(buf);

    const params = parts.map((p) => p.trim()).filter(Boolean);
    return { params, variadic: params.some((p) => p.startsWith('...')) };
  } catch {
    return fallback;
  }
}

export function introspect(mod: Record<string, unknown>): ExportEntry[] {
  const byIdentity = new Map<unknown, ExportEntry>();
  const out: ExportEntry[] = [];

  for (const [key, value] of Object.entries(mod)) {
    if (key === '__esModule') continue;

    const isRef = value !== null && (typeof value === 'object' || typeof value === 'function');
    const prior = isRef ? byIdentity.get(value) : undefined;

    // `export function curry` + `export default curry` are the SAME object. Without this
    // dedupe every function in the repo would be listed twice.
    if (prior) {
      prior.aliases.push(key);
      if (prior.key === 'default' && key !== 'default') {
        prior.key = key;
        prior.display = key;
      }
      continue;
    }

    const { params, variadic } = paramsOf(value);
    const entry: ExportEntry = {
      key,
      // dataMerge and deepEqual are default-only, but both are `const x = (…) => …`, so the
      // engine infers fn.name — show the real name rather than a bare "default".
      display: (typeof value === 'function' && value.name) || key,
      aliases: [],
      kind: kindOf(value),
      params,
      variadic,
      value,
    };
    if (isRef) byIdentity.set(value, entry);
    out.push(entry);
  }

  return out;
}

/** Array.prototype names a module installs on import, read off its raw source. */
export function prototypeInstalls(rawSource: string): string[] {
  return [...rawSource.matchAll(/\bArray\.prototype\.(\w+)\s*=/g)].map((m) => m[1]);
}

const MAX_YIELDS = 50;

/**
 * Pull a bounded number of values from an iterable or generator.
 * Never spread: idMaker() is infinite and `[...idMaker(10)]` hangs the tab permanently.
 */
export function pull(iterable: Iterable<unknown>): {
  yielded: unknown[];
  returned?: unknown;
  truncated: boolean;
} {
  const it = iterable[Symbol.iterator]();
  const yielded: unknown[] = [];
  for (let i = 0; i < MAX_YIELDS; i++) {
    const step = it.next();
    if (step.done) return { yielded, returned: step.value, truncated: false };
    yielded.push(step.value);
  }
  return { yielded, truncated: true };
}

/**
 * Evaluate a user-typed expression against a module's exports.
 *
 * Args are JS expressions, not JSON, because JSON cannot express what these topics need:
 * classNames(() => "lg"), myMap(arr, x => x * 2), curry(sum3). This is a localhost dev tool
 * evaluating the user's own text. Dev only: the deployed CSP blocks `new Function`, so App.tsx hides the box in the static build.
 */
export async function evaluate(expression: string, mod: Record<string, unknown>): Promise<unknown> {
  const names = Object.keys(mod).filter((k) => k !== '__esModule' && isIdent(k));
  const fn = new Function('mod', ...names, `return (${expression});`);
  return await fn(mod, ...names.map((n) => mod[n]));
}

const isIdent = (s: string) => /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(s) && s !== 'default';

/** A sensible starting expression so the box is never empty. */
export function seedExpression(entries: ExportEntry[], installs: string[]): string {
  if (installs.length) return `[1, 2, 3].${installs[0]}(x => x * 2)`;
  const first = entries.find((e) => e.kind === 'function' || e.kind === 'async');
  if (first) {
    const callee = isIdent(first.key) ? first.key : `mod[${JSON.stringify(first.key)}]`;
    return `${callee}(${first.params.map((p) => `/* ${p} */`).join(', ')})`;
  }
  const gen = entries.find((e) => e.kind === 'generator' || e.kind === 'iterable');
  if (gen) return isIdent(gen.key) ? gen.key : `mod[${JSON.stringify(gen.key)}]`;
  return 'mod';
}
