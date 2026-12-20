/**
 * Reads the JSON report that `pnpm test:ui` writes alongside serving the Vitest UI.
 *
 * Why both: the Vitest UI iframe is a global view, but the user asked for tests tied to the
 * problem statement. Joining this report to each topic gives per-topic pass/fail badges from
 * the SAME vitest process — no second runner, no browser-side test execution (vitest's
 * describe/it/expect do not exist in the browser).
 */

export interface AssertionResult {
  title: string;
  fullName: string;
  status: 'passed' | 'failed' | 'pending' | 'skipped' | 'todo';
  duration?: number;
  failureMessages?: string[];
}

export interface FileResult {
  name: string; // absolute path
  status: 'passed' | 'failed';
  assertionResults: AssertionResult[];
}

export interface Report {
  numTotalTests?: number;
  numPassedTests?: number;
  numFailedTests?: number;
  testResults: FileResult[];
}

export type TopicStatus = 'passed' | 'failed' | 'none';

const REPORT_URL = '/playground/.vitest-report.json';

/*
 * Vitest's watch mode rewrites the JSON report with ONLY the files it just re-ran — edit
 * curry.test.ts and the report shrinks to that one file. Replacing state wholesale would
 * therefore blank every other topic's badge on each save.
 *
 * So accumulate by absolute path instead: the first full run seeds every file, and each
 * subsequent partial run overlays the files it covered. (A deleted test file leaves a stale
 * entry behind until the next full `pnpm test` — acceptable for a dev-only panel.)
 */
const accumulated = new Map<string, FileResult>();
let lastRaw = '';

function merged(): Report | null {
  if (accumulated.size === 0) return null;
  const testResults = [...accumulated.values()];
  const all = testResults.flatMap((f) => f.assertionResults);
  return {
    testResults,
    numTotalTests: all.length,
    numPassedTests: all.filter((a) => a.status === 'passed').length,
    numFailedTests: all.filter((a) => a.status === 'failed').length,
  };
}

export async function fetchReport(): Promise<Report | null> {
  // The report only exists next to `pnpm dev`; the static site must not request it.
  if (!import.meta.env.DEV) return null;
  try {
    // Cache-bust: the file is rewritten in place on every watch run.
    const res = await fetch(`${REPORT_URL}?t=${Date.now()}`);
    if (!res.ok) return merged();
    const text = await res.text();
    if (text === lastRaw) return merged(); // unchanged since last poll
    lastRaw = text;
    for (const f of (JSON.parse(text) as Report).testResults ?? []) {
      accumulated.set(f.name, f);
    }
    return merged();
  } catch {
    return merged();
  }
}

/** Results for one topic, matched by suffix since the report stores absolute paths. */
export function resultsFor(report: Report | null, testPaths: string[]): FileResult[] {
  if (!report?.testResults || testPaths.length === 0) return [];
  return report.testResults.filter((f) =>
    testPaths.some((p) => f.name.replace(/\\/g, '/').endsWith(p))
  );
}

export function statusOf(files: FileResult[]): TopicStatus {
  if (files.length === 0) return 'none';
  return files.some((f) => f.status === 'failed') ? 'failed' : 'passed';
}
