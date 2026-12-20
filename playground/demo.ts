/**
 * The demo sidecar contract.
 *
 * Deliberately tiny — four fields and one helper. The *runner* carries the complexity
 * (timing, console capture, error handling), so that writing a demo stays a 10-second job.
 *
 * Usage, in src/core/throttle/throttle.demo.ts:
 *
 *   import { defineDemo } from "@pg/demo";
 *   import { throttle } from "./throttle.js";
 *
 *   export default defineDemo({
 *     cases: [{ label: "...", run: ({ log, wait }) => { ... } }],
 *   });
 */

export interface DemoContext {
  /** Append a line to the live timeline. Automatically prefixed with elapsed ms. */
  log: (...parts: unknown[]) => void;
  /** Sleep. The one primitive timing demos actually need. */
  wait: (ms: number) => Promise<void>;
  /** Milliseconds since this case started. */
  elapsed: () => number;
}

export interface DemoCase {
  label: string;
  /** One line of "what to notice", rendered under the label. */
  note?: string;
  /** Mark an intentional throw so the runner renders it as expected, not as a failure. */
  throws?: boolean;
  /** Return a value to display, or nothing when the timeline is the output. */
  run: (ctx: DemoContext) => unknown | Promise<unknown>;
}

export interface Demo {
  title?: string;
  cases: DemoCase[];
}

/** Identity function — exists purely for type inference and editor autocomplete. */
export const defineDemo = (demo: Demo): Demo => demo;

/* ── runner ─────────────────────────────────────────────────────────────── */

export interface TimelineLine {
  at: number;
  text: string;
  source: 'log' | 'console';
}

export interface CaseResult {
  label: string;
  note?: string;
  timeline: TimelineLine[];
  value?: unknown;
  hasValue: boolean;
  error?: unknown;
  /** true when the case threw and `throws: true` was declared — an expected outcome. */
  expectedThrow: boolean;
  durationMs: number;
}

export async function runCase(c: DemoCase): Promise<CaseResult> {
  const started = performance.now();
  const timeline: TimelineLine[] = [];
  const at = () => Math.round(performance.now() - started);

  const push = (source: TimelineLine['source'], parts: unknown[]) => {
    timeline.push({
      at: at(),
      source,
      text: parts.map((p) => (typeof p === 'string' ? p : safeStringify(p))).join(' '),
    });
  };

  // Capture console output for the duration of the case. src/core/deepEqual/deepEqual.ts logs on every
  // recursion; today that output only reaches devtools, which makes it invisible on the page.
  const native = { log: console.log, warn: console.warn, error: console.error };
  console.log = (...a: unknown[]) => push('console', a);
  console.warn = (...a: unknown[]) => push('console', a);
  console.error = (...a: unknown[]) => push('console', a);

  const ctx: DemoContext = {
    log: (...parts) => push('log', parts),
    wait: (ms) => new Promise((r) => setTimeout(r, ms)),
    elapsed: at,
  };

  try {
    const value = await c.run(ctx);
    return {
      label: c.label,
      note: c.note,
      timeline,
      value,
      hasValue: value !== undefined,
      expectedThrow: false,
      durationMs: at(),
    };
  } catch (error) {
    return {
      label: c.label,
      note: c.note,
      timeline,
      hasValue: false,
      error,
      expectedThrow: Boolean(c.throws),
      durationMs: at(),
    };
  } finally {
    console.log = native.log;
    console.warn = native.warn;
    console.error = native.error;
  }
}

/** Minimal stringify for timeline text. The rich renderer lives in inspect.ts. */
function safeStringify(v: unknown): string {
  if (typeof v === 'bigint') return `${v}n`;
  if (typeof v === 'symbol') return v.toString();
  if (typeof v === 'function') return `[Function: ${v.name || 'anonymous'}]`;
  try {
    return JSON.stringify(v) ?? String(v);
  } catch {
    return String(v);
  }
}
