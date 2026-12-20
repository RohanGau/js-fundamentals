# Dev, Test & Playground Harness

## Shared shell, thin adapter

The playground uses the shell shared with `data-structure-and-algorithm` ([ADR-0004](../../docs/adr/0004-shared-playground-shell.md), CONVENTIONS "Playground shell"). `playground/shell/` is a byte-identical copy of `data-structure-and-algorithm/playground/src/shell/`: never edit it here; change it there, run its tests, then copy the folder. `pnpm consistency` in `frontend-architecture-lab` fails on drift.

This repo's adapter:

- `playground/fsPlugin.ts` (dev only): `/__fs/list|read|write` for `src/<group>/<name>/*`. Only `.ts` files are writable; `.md` and `.html` are listed. Same-origin and JSON guards; pushes a `pg:fs` HMR event so the sidebar follows file changes.
- `playground/api.ts`: the dev source (the file API) and the static source (lazy `?raw` globs, edits in `localStorage`).
- `playground/App.tsx`: maps folders to units, builds the Run entry for `.demo.ts` cases, and adds the dev-only Vitest badge and panel.
- `playground/demo.ts`, `inspect.ts`: bundled into the worker as `@pg/demo` and `@pg/inspect`.
- `playground/testReport.ts`: reads `playground/.vitest-report.json` (dev only).

Adding `src/<group>/<name>/<name>.ts` makes the topic appear; there is no registry to update. Order and status badges come from `docs/TRACKER.md`.

---

## Sections

URL hash `#/<group>/<name>/<section>` (e.g. `#/core/throttle/run`). Old `problem` and `output` hashes redirect to `overview` and `run`.

1. **Overview**: the leading `/** ... */` block and trailing `//` lines of `<name>.ts` (`shell/doc.ts`), rendered with `marked`, ASCII diagrams kept as-is. Falls back to the intro of `approach.md`.
2. **Code**: Monaco, loaded on first open, editable. Cmd/Ctrl+S saves to disk in dev and to `localStorage` on the static site.
3. **Run** (Cmd/Ctrl+Enter): esbuild-wasm bundles the (possibly edited) topic with its `.demo.ts` and runs it in a Web Worker. Each `defineDemo` case shows its value or error and its `console.*` timeline; `throws: true` counts as a pass. Runs time out after 15 s.
4. **Tests** (Cmd/Ctrl+Shift+Enter): runs `<name>.test.ts` in the same worker (`describe`, `it`, `expect`, `vi` fake timers). In dev it also shows the saved-file results from the Vitest JSON report and the Vitest UI.
5. **Approach**: `approach.md` rendered with `marked`.
6. **Visualizer**: any `.html` in the folder, in a same-origin iframe, plus "open in new tab".

---

## Dev Server & Proxy Wiring (`vite.config.ts` & `package.json`)

Running `pnpm dev` launches two processes via `concurrently`:

1. **Vite (`:3000`, `strictPort: true`):** Serves `/playground/index.html` and proxies Vitest endpoints:
   - `/__vitest_api__` → `ws://localhost:51204` (`ws: true`, matched first)
   - `/__vitest__` → `http://localhost:51204` (note: iframe uses trailing slash `/__vitest__/`)
   - `/__vitest_attachment__` → `http://localhost:51204`
2. **Vitest UI (`:51204`, `strictPort`):** Runs `vitest --ui --watch --open=false --reporter=default --reporter=json --outputFile=playground/.vitest-report.json`.
3. **Test Match Pattern:** `test: { include: ["src/**/*.test.ts"] }`.
