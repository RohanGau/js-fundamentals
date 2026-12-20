import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { marked } from 'marked';
import { Badge as UiBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getTopics, loadTestSourceAt, resolveFuzzyTests, subscribe, type Topic } from './registry';
import { extractDoc } from './doc';
import { inspect } from './inspect';
import { runCase, type CaseResult, type Demo } from './demo';
import {
  evaluate,
  introspect,
  prototypeInstalls,
  pull,
  seedExpression,
  type ExportEntry,
} from './introspect';
import { fetchReport, resultsFor, statusOf, type Report, type TopicStatus } from './testReport';

const TABS = ['problem', 'approach', 'code', 'output', 'tests'] as const;
type Tab = (typeof TABS)[number];

/* ── url hash: #/core/throttle/output ───────────────────────────────────────
 * Keeps the selection across the full page reloads that an edit to registry.ts
 * can still trigger (it is not a component, so react-refresh cannot accept it).
 */
function readHash(): { id?: string; tab: Tab } {
  const m = /^#\/(.+?)\/(problem|approach|code|output|tests)$/.exec(location.hash);
  if (m) return { id: m[1], tab: m[2] as Tab };
  const only = /^#\/(.+)$/.exec(location.hash);
  return { id: only?.[1], tab: 'problem' };
}

export default function App() {
  const [topics, setTopics] = useState<Topic[]>(getTopics);
  const [{ id, tab }, setRoute] = useState(readHash);
  const [fuzzy, setFuzzy] = useState<Map<string, string[]>>(new Map());
  const [report, setReport] = useState<Report | null>(null);

  useEffect(() => subscribe(setTopics), []);
  useEffect(() => {
    const onHash = () => setRoute(readHash());
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => {
    void resolveFuzzyTests().then(setFuzzy);
  }, [topics]);

  // Poll the report rather than HMR-ing a JSON file — simpler and it also picks up runs
  // started before the page was opened.
  useEffect(() => {
    if (!import.meta.env.DEV) return; // static site: no live report
    let alive = true;
    const tick = () => void fetchReport().then((r) => alive && setReport(r));
    tick();
    const h = setInterval(tick, 2000);
    return () => {
      alive = false;
      clearInterval(h);
    };
  }, []);

  const current = topics.find((t) => t.id === id) ?? topics[0];
  const go = (nextId: string, nextTab: Tab) => {
    location.hash = `#/${nextId}/${nextTab}`;
  };

  const testPathsFor = useCallback(
    (t: Topic) => (t.testPath ? [t.testPath] : (fuzzy.get(t.id) ?? [])),
    [fuzzy]
  );

  const grouped = useMemo(() => {
    const m = new Map<string, Topic[]>();
    for (const t of topics) {
      if (!m.has(t.group)) m.set(t.group, []);
      m.get(t.group)!.push(t);
    }
    return [...m.entries()];
  }, [topics]);

  return (
    <div className="shell">
      <aside>
        <h1>
          JS Fundamentals
          <UiBadge variant="secondary">{topics.length}</UiBadge>
        </h1>
        {grouped.map(([group, items]) => (
          <section key={group}>
            <h2>{group}</h2>
            <ul>
              {items.map((t) => {
                const status = statusOf(resultsFor(report, testPathsFor(t)));
                return (
                  <li key={t.id}>
                    <button
                      className={t.id === current?.id ? 'active' : ''}
                      onClick={() => go(t.id, tab)}
                    >
                      <span>{t.name}</span>
                      <Badge status={status} hasDemo={Boolean(t.demoPath)} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        <p className="hint">
          Add <code>src/&lt;group&gt;/&lt;name&gt;.ts</code> and it appears here instantly.
        </p>
      </aside>

      <main>
        {!current ? (
          <p className="empty">No topics found under src/.</p>
        ) : (
          <Tabs
            value={tab}
            onValueChange={(t) => go(current.id, t as Tab)}
            className="flex-1 gap-0"
          >
            <header>
              <div>
                <h2>{current.id}</h2>
                <code>{current.srcPath}</code>
              </div>
              <TabsList aria-label="Topic sections">
                {TABS.map((t) => (
                  <TabsTrigger key={t} value={t} className="capitalize">
                    {t}
                  </TabsTrigger>
                ))}
              </TabsList>
            </header>
            <div className="panel">
              <TabsContent value="problem">
                <ProblemTab topic={current} />
              </TabsContent>
              <TabsContent value="approach">
                <ApproachTab topic={current} />
              </TabsContent>
              <TabsContent value="code">
                <CodeTab topic={current} />
              </TabsContent>
              <TabsContent value="output">
                <OutputTab topic={current} />
              </TabsContent>
              <TabsContent value="tests">
                <TestsTab topic={current} report={report} testPaths={testPathsFor(current)} />
              </TabsContent>
            </div>
          </Tabs>
        )}
      </main>
    </div>
  );
}

function Badge({ status, hasDemo }: { status: TopicStatus; hasDemo: boolean }) {
  return (
    <span className="badges">
      {hasDemo && <i className="demo" title="has a .demo.ts sidecar" />}
      <i className={`dot ${status}`} title={`tests: ${status}`} />
    </span>
  );
}

/* ── tabs ──────────────────────────────────────────────────────────────── */

function useSource(topic: Topic) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    setSrc(null);
    void topic.loadSource().then(setSrc);
  }, [topic.srcPath, topic]);
  return src;
}

function ProblemTab({ topic }: { topic: Topic }) {
  const src = useSource(topic);
  if (src === null) return <p className="empty">Loading…</p>;

  const { problem, notes, problemIsMarkdown, notesIsMarkdown } = extractDoc(src);

  if (!problem && !notes) {
    return (
      <div className="empty-state">
        <p>No problem statement yet.</p>
        <p>
          Add a <code>/** … */</code> block at the top of <code>{topic.srcPath}</code> and it will
          appear here. Long-form markdown notes in trailing <code>//</code> comments are rendered
          too.
        </p>
      </div>
    );
  }

  return (
    <article className="doc">
      {problem &&
        (problemIsMarkdown ? (
          <div dangerouslySetInnerHTML={{ __html: marked.parse(problem) as string }} />
        ) : (
          // deepClone's leading block is ASCII art with indented code samples; a markdown
          // renderer would reflow it into prose, so it stays preformatted.
          <pre className="ascii">{problem}</pre>
        ))}
      {notes && (
        <>
          <hr />
          {notesIsMarkdown ? (
            <div dangerouslySetInnerHTML={{ __html: marked.parse(notes) as string }} />
          ) : (
            <pre className="ascii">{notes}</pre>
          )}
        </>
      )}
    </article>
  );
}

function ApproachTab({ topic }: { topic: Topic }) {
  const [md, setMd] = useState<string | null>(null);
  useEffect(() => {
    setMd(null);
    if (topic.loadApproach) void topic.loadApproach().then(setMd);
  }, [topic]);

  return (
    <article className="doc">
      {topic.visualizerUrl && (
        <p>
          <a href={topic.visualizerUrl} target="_blank" rel="noreferrer">
            Open visualizer →
          </a>
        </p>
      )}
      {!topic.loadApproach ? (
        <p className="empty">
          No approach note yet. Add <code>approach.md</code> beside <code>{topic.srcPath}</code>.
        </p>
      ) : md === null ? (
        <p className="empty">Loading…</p>
      ) : (
        <div dangerouslySetInnerHTML={{ __html: marked.parse(md) as string }} />
      )}
    </article>
  );
}

function CodeTab({ topic }: { topic: Topic }) {
  const src = useSource(topic);
  return src === null ? (
    <p className="empty">Loading…</p>
  ) : (
    <pre className="code">
      <code>{src}</code>
    </pre>
  );
}

function OutputTab({ topic }: { topic: Topic }) {
  const [demo, setDemo] = useState<Demo | null>(null);
  const [mod, setMod] = useState<Record<string, unknown> | null>(null);
  const [src, setSrc] = useState('');
  const [results, setResults] = useState<CaseResult[]>([]);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [m, s] = await Promise.all([topic.loadModule(), topic.loadSource()]);
    setMod(m);
    setSrc(s);
    setDemo(topic.loadDemo ? (await topic.loadDemo()).default : null);
  }, [topic]);

  useEffect(() => {
    setDemo(null);
    setMod(null);
    setResults([]);
    void load();
  }, [load]);

  const runAll = useCallback(async () => {
    if (!demo) return;
    setBusy(true);
    const out: CaseResult[] = [];
    for (const c of demo.cases) {
      out.push(await runCase(c));
      setResults([...out]);
    }
    setBusy(false);
  }, [demo]);

  // Re-run automatically when the demo loads, and again after any HMR update — editing
  // throttle.ts in the editor and alt-tabbing should show the new behaviour already applied.
  const ran = useRef<Demo | null>(null);
  useEffect(() => {
    if (demo && ran.current !== demo) {
      ran.current = demo;
      void runAll();
    }
  }, [demo, runAll]);

  if (!mod) return <p className="empty">Loading…</p>;

  return (
    <div className="output">
      {demo ? (
        <>
          <div className="toolbar">
            {demo.title && <strong>{demo.title}</strong>}
            <Button size="sm" variant="secondary" onClick={runAll} disabled={busy}>
              {busy ? 'Running…' : 'Re-run'}
            </Button>
          </div>
          {results.map((r, i) => (
            <CaseView key={i} result={r} />
          ))}
        </>
      ) : (
        <Fallback topic={topic} mod={mod} src={src} />
      )}
    </div>
  );
}

function CaseView({ result }: { result: CaseResult }) {
  const failed = result.error !== undefined && !result.expectedThrow;
  return (
    <section className={`case ${failed ? 'bad' : 'good'}`}>
      <h3>
        {result.label}
        <em>{result.durationMs}ms</em>
      </h3>
      {result.note && <p className="note">{result.note}</p>}
      {result.timeline.length > 0 && (
        <pre className="timeline">
          {result.timeline
            .map(
              (l) =>
                `t=${String(l.at).padStart(4)}ms  ${l.source === 'console' ? '· ' : ''}${l.text}`
            )
            .join('\n')}
        </pre>
      )}
      {result.hasValue && <pre className="value">{inspect(result.value)}</pre>}
      {result.error !== undefined && (
        <pre className={result.expectedThrow ? 'value' : 'error'}>
          {result.expectedThrow ? 'threw as expected → ' : 'unexpected throw → '}
          {inspect(result.error)}
        </pre>
      )}
    </section>
  );
}

function Fallback({
  topic,
  mod,
  src,
}: {
  topic: Topic;
  mod: Record<string, unknown>;
  src: string;
}) {
  const entries = useMemo(() => introspect(mod), [mod]);
  const installs = useMemo(() => prototypeInstalls(src), [src]);
  const [expr, setExpr] = useState(() => seedExpression(entries, installs));
  const [out, setOut] = useState<string>('');

  useEffect(() => setExpr(seedExpression(entries, installs)), [entries, installs]);

  const run = async () => {
    try {
      const v = await evaluate(expr, mod);
      setOut(inspect(v));
    } catch (e) {
      setOut(`${e instanceof Error ? e.name + ': ' + e.message : String(e)}`);
    }
  };

  return (
    <>
      <div className="notice">
        No <code>{topic.name}.demo.ts</code> yet — showing this module's exports. Create{' '}
        <code>{topic.srcPath.replace(/\.ts$/, '.demo.ts')}</code> for curated examples.
      </div>

      {installs.length > 0 && (
        <div className="notice warn">
          Importing this module installs{' '}
          {installs.map((n) => (
            <code key={n}>Array.prototype.{n}</code>
          ))}
          . It is live right now — try it below.
        </div>
      )}

      <ul className="exports">
        {entries.map((e) => (
          <ExportRow key={e.key} entry={e} />
        ))}
      </ul>

      {/* new Function is blocked by the production CSP, so the box is dev-only. */}
      {import.meta.env.DEV && (
        <div className="evalbox">
          <label>Evaluate (JS expression, exports are in scope)</label>
          <textarea value={expr} onChange={(ev) => setExpr(ev.target.value)} rows={3} />
          <Button size="sm" variant="secondary" onClick={run}>
            Run
          </Button>
          {out && <pre className="value">{out}</pre>}
        </div>
      )}
    </>
  );
}

function TestSource({ path }: { path: string }) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    void loadTestSourceAt(path).then((t) => alive && setSrc(t));
    return () => {
      alive = false;
    };
  }, [path]);
  return (
    <section className="case">
      <h3>{path.split('/').pop()}</h3>
      {src === null ? (
        <p className="empty">Loading…</p>
      ) : (
        <pre className="code">
          <code>{src}</code>
        </pre>
      )}
    </section>
  );
}

function ExportRow({ entry }: { entry: ExportEntry }) {
  const sig =
    entry.kind === 'function' || entry.kind === 'async' || entry.kind === 'generator'
      ? `${entry.display}(${entry.params.join(', ')})`
      : entry.display;

  // Generators and iterables are pulled with a cap: idMaker() is infinite and spreading it
  // would hang the tab permanently.
  const preview =
    entry.kind === 'generator' || entry.kind === 'iterable'
      ? null
      : entry.kind === 'value'
        ? inspect(entry.value, { maxDepth: 2 })
        : null;

  return (
    <li>
      <code className="sig">{sig}</code>
      <UiBadge variant="outline" className="uppercase">
        {entry.kind}
      </UiBadge>
      {entry.aliases.length > 0 && <span className="alias">also: {entry.aliases.join(', ')}</span>}
      {entry.kind === 'iterable' && (
        <pre className="value">{inspect(pull(entry.value as Iterable<unknown>))}</pre>
      )}
      {preview && <pre className="value">{preview}</pre>}
    </li>
  );
}

function TestsTab({
  topic,
  report,
  testPaths,
}: {
  topic: Topic;
  report: Report | null;
  testPaths: string[];
}) {
  const [uiUp, setUiUp] = useState<boolean | null>(null);
  const [showUi, setShowUi] = useState(false);
  const files = resultsFor(report, testPaths);

  useEffect(() => {
    // Health-gate the iframe: if vitest is not running, Vite's proxy returns a raw
    // ECONNREFUSED page, which is a confusing thing to embed.
    if (!import.meta.env.DEV) return; // static site: no Vitest UI to probe
    let alive = true;
    fetch('/__vitest__/', { method: 'HEAD' })
      .then((r) => alive && setUiUp(r.ok))
      .catch(() => alive && setUiUp(false));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="tests">
      {testPaths.length === 0 ? (
        <div className="empty-state">
          <p>No tests for this topic yet.</p>
          <p>
            Create <code>{`src/${topic.id}/${topic.name}.test.ts`}</code> and the badge plus results
            appear here.
          </p>
        </div>
      ) : (
        <>
          {!import.meta.env.DEV && (
            <>
              <p className="empty">
                Run <code>pnpm dev</code> locally for live tests. This site only shows the source,
                demo and test files.
              </p>
              {testPaths.map((p) => (
                <TestSource key={p} path={p} />
              ))}
            </>
          )}
          {files.length === 0 && import.meta.env.DEV && (
            <p className="empty">
              Found <code>{testPaths.join(', ')}</code>, waiting for a run. Start{' '}
              <code>pnpm dev</code>.
            </p>
          )}
          {files.map((f) => (
            <section key={f.name} className={`case ${f.status === 'failed' ? 'bad' : 'good'}`}>
              <h3>
                {f.name.split('/').pop()}
                <em>
                  {f.assertionResults.filter((a) => a.status === 'passed').length}/
                  {f.assertionResults.length} passed
                </em>
              </h3>
              <ul className="assertions">
                {f.assertionResults.map((a, i) => (
                  <li key={i} className={a.status}>
                    <span className="mark">{a.status === 'passed' ? '✓' : '✗'}</span>
                    {a.fullName || a.title}
                    {a.failureMessages?.length ? (
                      <pre className="error">{a.failureMessages.join('\n')}</pre>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </>
      )}

      {import.meta.env.DEV && (
        <div className="uipanel">
          <div className="toolbar">
            <strong>Full Vitest UI</strong>
            <span className="spacer" />
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setShowUi((v) => !v)}
              disabled={uiUp === false}
            >
              {showUi ? 'Hide' : 'Show'}
            </Button>
            {/* Escape hatch for every failure mode: proxy broken, vitest down, future headers. */}
            <Button asChild size="sm" variant="outline">
              <a href="http://localhost:51204/__vitest__/" target="_blank" rel="noreferrer">
                Open in new tab →
              </a>
            </Button>
          </div>
          {uiUp === false && (
            <p className="empty">
              Vitest UI is not running. Start it with <code>pnpm dev</code> (or{' '}
              <code>pnpm test:ui</code>).
            </p>
          )}
          {/* Trailing slash is load-bearing: /__vitest__ without it skips the token-injecting
            middleware and the websocket is rejected, leaving the UI stuck on "connecting". */}
          {showUi && uiUp && <iframe src="/__vitest__/" title="Vitest UI" loading="lazy" />}
        </div>
      )}
    </div>
  );
}
