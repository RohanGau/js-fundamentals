/// <reference types="vite/client" />
import type { Demo } from './demo';

export interface Topic {
  id: string; // "core/throttle" — stable, hash-safe
  group: string; // "core" | "polyfills"
  name: string; // "throttle"
  srcPath: string; // "/src/core/throttle/throttle.ts"
  loadModule: () => Promise<Record<string, unknown>>;
  loadSource: () => Promise<string>;
  demoPath?: string;
  loadDemo?: () => Promise<{ default: Demo }>;
  testPath?: string;
  loadTestSource?: () => Promise<string>;
  /** Raw markdown of <topic>/approach.md, when present. */
  loadApproach?: () => Promise<string>;
  /** Served path of <topic>/visualizer.html (standalone page, opened in a new tab). */
  visualizerUrl?: string;
}

/*
 * The two pattern arrays below are duplicated ON PURPOSE.
 *
 * Vite extracts import.meta.glob patterns statically at transform time, so hoisting them
 * into a shared `const PATTERNS = [...]` does not error — it silently produces an EMPTY
 * record, and the sidebar comes up blank. Keep the two lists in sync by hand.
 *
 * Everything is lazy (no `eager`). A lazy glob still exposes every key synchronously at
 * module init, which is all the sidebar needs, at zero transfer cost. Going eager on the
 * raw glob would inline ~1,400 lines of source (deepClone alone is 634) into this module.
 */
const IMPL = import.meta.glob<Record<string, unknown>>([
  '/src/**/*.ts',
  '!/src/**/*.test.ts',
  '!/src/**/*.demo.ts',
  '!/src/**/*.d.ts',
  '!/src/index.ts',
]);

const IMPL_RAW = import.meta.glob<string>(
  ['/src/**/*.ts', '!/src/**/*.test.ts', '!/src/**/*.demo.ts', '!/src/**/*.d.ts', '!/src/index.ts'],
  { query: '?raw', import: 'default' }
);

const DEMOS = import.meta.glob<{ default: Demo }>('/src/**/*.demo.ts');

// Tests are globbed for their SOURCE TEXT only. Never import a test module in the browser —
// vitest's describe/it/expect do not exist there and the import throws.
const TEST_RAW = import.meta.glob<string>('/src/**/*.test.ts', {
  query: '?raw',
  import: 'default',
});

// Optional teaching files beside each topic. Both are auto-discovered, no registration.
const APPROACH_RAW = import.meta.glob<string>('/src/**/approach.md', {
  query: '?raw',
  import: 'default',
});
// Keys only (existence check); the HTML itself is never loaded here. The page is served as a
// standalone file: by Vite at /src/... in dev, and copied to dist-site/<group>/<name>/ by the
// copy-visualizers plugin in vite.config.ts for the static site.
const VISUALIZERS = import.meta.glob<string>('/src/**/visualizer.html', {
  query: '?raw',
  import: 'default',
});

const TOPIC_FILE = /^\/src\/([^/]+)\/([^/]+)\/\2\.ts$/;

function build(): Topic[] {
  // One topic per folder: /src/<group>/<name>/<name>.ts. Helper files in a topic folder are skipped.
  return Object.keys(IMPL)
    .filter((p) => TOPIC_FILE.test(p))
    .sort()
    .map((srcPath) => {
      const [, group, name] = srcPath.match(TOPIC_FILE)!;
      const id = `${group}/${name}`;

      const demoPath = srcPath.replace(/\.ts$/, '.demo.ts');

      // The test sits beside the implementation: <topic>/<name>.test.ts.
      const colocated = srcPath.replace(/\.ts$/, '.test.ts');
      const testPath = TEST_RAW[colocated] ? colocated : undefined;

      const dir = srcPath.replace(/[^/]+$/, '');
      const approachPath = `${dir}approach.md`;
      const visualizerPath = `${dir}visualizer.html`;

      return {
        id,
        group,
        name,
        srcPath,
        loadModule: IMPL[srcPath],
        loadSource: IMPL_RAW[srcPath],
        demoPath: DEMOS[demoPath] ? demoPath : undefined,
        loadDemo: DEMOS[demoPath],
        testPath,
        loadTestSource: testPath ? TEST_RAW[testPath] : undefined,
        loadApproach: APPROACH_RAW[approachPath],
        visualizerUrl: VISUALIZERS[visualizerPath]
          ? import.meta.env.DEV
            ? visualizerPath
            : `${import.meta.env.BASE_URL}${group}/${name}/visualizer.html`
          : undefined,
      };
    });
}

export let topics: Topic[] = build();
export const groupsOf = (list: Topic[]) => [...new Set(list.map((t) => t.group))];

/**
 * Content-based fallback for test files that do not follow the <topic>.test.ts convention
 * (e.g. arrayPolyfills.test.ts covering three modules). Scans each test's source for an
 * import of the topic. Memoised; called once on mount.
 *
 * This exists so that no mapping table is ever needed — a table would be manual registration
 * in disguise and would go stale the first time a new topic is added.
 */
let fuzzyCache: Map<string, string[]> | null = null;

/** Raw source of one test file by its glob key; used by the static site's Tests tab. */
export async function loadTestSourceAt(path: string): Promise<string | null> {
  const load = TEST_RAW[path];
  return load ? await load() : null;
}

export async function resolveFuzzyTests(): Promise<Map<string, string[]>> {
  if (fuzzyCache) return fuzzyCache;
  const map = new Map<string, string[]>();
  const sources = await Promise.all(
    Object.entries(TEST_RAW).map(async ([p, load]) => [p, await load()] as const)
  );
  for (const t of topics) {
    if (t.testPath) continue;
    // matches  from "../polyfills/arrayMap.js"  or  import "../polyfills/arrayMap"
    const re = new RegExp(`["'][^"']*/${t.name}(?:\\.[jt]s)?["']`);
    const hits = sources.filter(([, src]) => re.test(src)).map(([p]) => p);
    if (hits.length) map.set(t.id, hits);
  }
  fuzzyCache = map;
  return map;
}

/* ── HMR ──────────────────────────────────────────────────────────────────────
 * Verified against Vite 7.3.1: creating a NEW file under src/ fires
 * watcher.on("add") → onHMRUpdate("create") → the import-glob plugin's hotUpdate,
 * which invalidates this module. So a brand-new topic appears with no server restart.
 *
 * This module is not a React component, so react-refresh cannot accept it. We self-accept
 * and notify subscribers instead of taking a full page reload.
 */
type Listener = (next: Topic[]) => void;
const listeners = new Set<Listener>();

export function subscribe(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export const getTopics = () => topics;

if (import.meta.hot) {
  import.meta.hot.accept((next) => {
    // Runs in the OLD module's scope: `listeners` is the set React actually subscribed to,
    // while next.topics is the freshly-built list.
    if (!next) return;
    topics = (next as unknown as { topics: Topic[] }).topics;
    fuzzyCache = null;
    listeners.forEach((fn) => fn(topics));
  });
}
