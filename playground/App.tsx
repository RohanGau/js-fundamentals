// JS adapter for the shared playground shell (docs/adr/0004). Topic files live under src/.
import { useEffect, useState } from 'react';
import tracker from 'virtual:tracker';
import { Button } from '@/components/ui/button';
import { Playground } from '@/shell/Playground';
import type { Unit } from '@/shell/unit';
import { cn } from '@/lib/utils';
import { source } from './api';
import demoSource from './demo.ts?raw';
import inspectSource from './inspect.ts?raw';
import { fetchReport, resultsFor, statusOf, type Report } from './testReport';

const MODULES = { '@pg/demo': demoSource, '@pg/inspect': inspectSource };

/** Runs every case of the unit's `.demo.ts` in the worker and posts one `case` message each. */
function demoEntry(unit: Unit, file: string) {
  if (!unit.demoFile || file !== unit.mainFile) return undefined;
  const demo = unit.demoFile.slice(unit.id.length + 1);
  return {
    path: `${unit.id}/__run__.ts`,
    source: `import demo from './${demo}';
import { runCase } from '@pg/demo';
import { inspect } from '@pg/inspect';
const pg = (globalThis as any).__pg;
pg.task(async () => {
  if (demo.title) console.info(demo.title);
  for (const c of demo.cases) {
    const r = await runCase(c);
    pg.post({
      type: 'case',
      label: r.label,
      note: r.note,
      timeline: r.timeline,
      value: r.hasValue ? inspect(r.value) : undefined,
      error: r.error !== undefined ? inspect(r.error) : undefined,
      expectedThrow: r.expectedThrow,
      ms: r.durationMs,
    });
  }
});
`,
  };
}

/** Dev only: the Vitest JSON report written by `pnpm dev`, polled every 2 s. */
function useReport() {
  const [report, setReport] = useState<Report | null>(null);
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    let alive = true;
    const tick = () => void fetchReport().then((r) => alive && setReport(r));
    tick();
    const h = setInterval(tick, 2000);
    return () => {
      alive = false;
      clearInterval(h);
    };
  }, []);
  return report;
}

const testPaths = (unit: Unit) => (unit.testFile ? [`/src/${unit.testFile}`] : []);

function TestDot({ unit, report }: { unit: Unit; report: Report | null }) {
  const status = statusOf(resultsFor(report, testPaths(unit)));
  if (status === 'none') return null;
  return (
    <span
      title={status === 'passed' ? 'Vitest: passing' : 'Vitest: failing'}
      className={cn(
        'size-2 shrink-0 rounded-full',
        status === 'passed' ? 'bg-success' : 'bg-destructive'
      )}
    />
  );
}

/** Dev only: the saved files' results from the real Vitest run, plus the full Vitest UI. */
function VitestPanel({ unit, report }: { unit: Unit; report: Report | null }) {
  const [uiUp, setUiUp] = useState<boolean | 'token' | null>(null);
  const [showUi, setShowUi] = useState(false);
  const files = resultsFor(report, testPaths(unit));

  useEffect(() => {
    // Health-gate the iframe: without vitest, the proxy returns a raw ECONNREFUSED page.
    // Vitest 5 answers 403 until the UI is opened with the token it prints at startup.
    let alive = true;
    fetch('/__vitest__/', { method: 'HEAD' })
      .then((r) => alive && setUiUp(r.ok || (r.status === 403 ? 'token' : false)))
      .catch(() => alive && setUiUp(false));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <section className="grid gap-2 rounded-md border bg-card p-3 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <strong>Vitest (saved files)</strong>
        <span className="flex-1" />
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setShowUi((v) => !v)}
          disabled={uiUp !== true}
        >
          {showUi ? 'Hide UI' : 'Show UI'}
        </Button>
        <Button asChild size="sm" variant="outline">
          <a href="http://localhost:51204/__vitest__/" target="_blank" rel="noreferrer">
            Open in new tab
          </a>
        </Button>
      </div>
      <p className="text-muted-foreground">
        The output above runs your current editor code in the browser. This panel is the real Vitest
        run for the files on disk.
      </p>
      {!unit.testFile && <p className="text-muted-foreground">No test file for this topic.</p>}
      {unit.testFile && files.length === 0 && (
        <p className="text-muted-foreground">
          Waiting for a Vitest run of <code>{unit.testFile}</code>. Start <code>pnpm dev</code>.
        </p>
      )}
      {files.map((f) => (
        <ul key={f.name} className="grid gap-1 font-mono text-[13px]">
          {f.assertionResults.map((a, i) => (
            <li key={i} className={a.status === 'failed' ? 'text-destructive' : 'text-success'}>
              {a.status === 'passed' ? '✓' : a.status === 'failed' ? '✗' : '○'}{' '}
              {a.fullName || a.title}
              {a.failureMessages?.length ? (
                <pre className="ml-4 whitespace-pre-wrap">{a.failureMessages.join('\n')}</pre>
              ) : null}
            </li>
          ))}
        </ul>
      ))}
      {uiUp === 'token' && (
        <p className="text-muted-foreground">
          Vitest UI needs its access token. Open the <code>?token=</code> URL printed by{' '}
          <code>pnpm dev</code> in the terminal.
        </p>
      )}
      {uiUp === false && (
        <p className="text-muted-foreground">
          Vitest UI is not running. Start it with <code>pnpm dev</code> (or{' '}
          <code>pnpm test:ui</code>).
        </p>
      )}
      {/* The trailing slash is load-bearing: without it the token middleware is skipped. */}
      {showUi && uiUp === true && (
        <iframe
          src="/__vitest__/"
          title="Vitest UI"
          loading="lazy"
          className="h-[70vh] w-full rounded-md border"
        />
      )}
    </section>
  );
}

export default function App() {
  const report = useReport();
  return (
    <Playground
      site="js"
      title="JS Fundamentals"
      root="src"
      source={source}
      tracker={tracker}
      visualizerUrl={(p) => (import.meta.env.DEV ? `/src/${p}` : `${import.meta.env.BASE_URL}${p}`)}
      modules={MODULES}
      timeoutMs={15000}
      runEntry={demoEntry}
      unitBadge={import.meta.env.DEV ? (u) => <TestDot unit={u} report={report} /> : undefined}
      testsExtra={import.meta.env.DEV ? (u) => <VitestPanel unit={u} report={report} /> : undefined}
    />
  );
}
