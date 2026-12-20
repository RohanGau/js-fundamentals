# Dev, Test & Playground Harness

## Zero-Registration Auto-Discovery (`playground/registry.ts`)

Adding a file `src/<group>/<name>.ts` automatically registers a topic in the Playground sidebar with **zero manual configuration** and updates live via Vite HMR (`import.meta.hot.accept`).

`playground/registry.ts` scans:

- `IMPL` / `IMPL_RAW`: `/src/**/*.ts`, excluding `*.test.ts`, `*.demo.ts`, `*.d.ts`, `src/index.ts`.
- `DEMOS`: `/src/**/*.demo.ts`.
- `TEST_RAW`: `/src/**/*.test.ts` (loaded as raw text only — never imported in the browser, because Vitest globals do not exist in browser runtime).

> **Vite constraint:** `IMPL` and `IMPL_RAW` glob arrays inside `playground/registry.ts` must remain duplicated as static string literals. Hoisting them to a shared constant causes Vite's static analyzer to emit an empty map.

---

## The 4-Tab Topic Pipeline (`playground/App.tsx`)

URL hash routing follows `#/<group>/<name>/<tab>` (e.g. `#/core/throttle/output`):

1. **Problem Tab (`playground/doc.ts`)**
   - Extracts the leading `/** ... */` JSDoc block and all trailing `//` comment lines from the implementation file.
   - Renders Markdown via `marked`, or preserves preformatted ASCII diagrams (such as `deepClone.ts` memory diagrams) when non-markdown formatting is detected.
2. **Code Tab**
   - Displays raw TypeScript source loaded via Vite's `?raw` import.
3. **Output Tab (`playground/demo.ts`, `playground/introspect.ts`, `playground/inspect.ts`)**
   - **If `<name>.demo.ts` exists:** Runs each case in `defineDemo({ title, cases })` with `DemoContext` (`log`, `wait`, `elapsed`), captures `console.*` timeline entries with millisecond timestamps, and treats `throws: true` as an expected pass.
   - **If no `.demo.ts` exists:** Falls back to `introspect(mod)` — inspects exported functions/async functions/generators/iterables/classes, detects `Array.prototype.<name>` installs, and provides an interactive JS expression evaluator using `inspect()` (which formats cycles, `Map`, `Set`, and `Symbol` safely).
4. **Tests Tab (`playground/testReport.ts`, `playground/App.tsx`)**
   - Resolves tests in priority order:
     1. Colocated: `src/<group>/<name>/<name>.test.ts` (topic = folder `src/<group>/<name>/` holding `<name>.ts`)
     2. Fuzzy fallback: `resolveFuzzyTests()` scans test source text for imports matching `/<name>(.[jt]s)?`.
   - Polls `playground/.vitest-report.json` every 2 seconds to update sidebar pass/fail badges and assertion lists.
   - Embeds the live Vitest UI (`/__vitest__/`) via Vite's proxy.

---

## Dev Server & Proxy Wiring (`vite.config.ts` & `package.json`)

Running `pnpm dev` launches two processes via `concurrently`:

1. **Vite (`:3000`, `strictPort: true`):** Serves `/playground/index.html` and proxies Vitest endpoints:
   - `/__vitest_api__` → `ws://localhost:51204` (`ws: true`, matched first)
   - `/__vitest__` → `http://localhost:51204` (note: iframe uses trailing slash `/__vitest__/`)
   - `/__vitest_attachment__` → `http://localhost:51204`
2. **Vitest UI (`:51204`, `strictPort`):** Runs `vitest --ui --watch --open=false --reporter=default --reporter=json --outputFile=playground/.vitest-report.json`.
3. **Test Match Pattern:** `test: { include: ["src/**/*.test.ts"] }`.
