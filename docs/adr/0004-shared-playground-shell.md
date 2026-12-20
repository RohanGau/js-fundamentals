# 0004. One playground shell for /js and /dsa

- Status: accepted
- Date: 2026-12-20

## Context

The two playgrounds shared the theme and `components/ui/*` but not the information architecture. `/js/` was topic-first with read-only code and tabs Problem, Approach, Code, Output, Tests. `/dsa/` was a file-first IDE with Monaco. An architect opening either site should find the same things in the same places and order. The full record is [data-structure-and-algorithm ADR-0004](https://github.com/RohanGau/data-structure-and-algorithm/blob/main/docs/adr/0004-shared-playground-shell.md); this file records what it means here.

Drivers: one mental model across sites; edit and run code on the static site under the production CSP; no Web Vitals regression (ADR-0003).

## Options

1. **Keep the topic UI, align styles only.** Cheap, but the order and features still differ.
2. **A shared npm package.** A third repo to publish for two consumers.
3. **Copy-in shell, byte-identical, checked by `pnpm consistency` (chosen).**

## Decision

Option 3. `playground/shell/` is a copy of `data-structure-and-algorithm/playground/src/shell/`; change it there first.

- Units are topic folders `src/<group>/<name>/`, listed from the files and ordered and badged from `docs/TRACKER.md`. `playground/registry.ts`, `introspect.ts` and `doc.ts` are gone, so there is no `IMPL`/`IMPL_RAW` list to keep in sync.
- Sections: Overview, Code, Run, Tests, Approach, Visualizer. URL `#/<group>/<name>/<section>`.
- Code is editable in Monaco (loaded on the Code tab). Dev saves through `playground/fsPlugin.ts` (only `src/<group>/<name>/*.ts`); the static site saves to `localStorage`.
- Run bundles the edited topic with its `.demo.ts` in the browser (esbuild-wasm, Web Worker) and shows the demo cases. Tests runs the `.test.ts` in the same worker; dev also shows the live Vitest report and the Vitest UI.
- CSP adds `'wasm-unsafe-eval'` and `worker-src 'self' blob:`; visualizer pages allow same-origin framing.

## Evidence

All 226 tests (178 unit, 48 property) pass in the in-browser harness, same as Vitest. Lighthouse as in ADR-0003, median of 3, 2026-12-20: performance 1.00, LCP 1670 ms (was 766), TBT 0, CLS 0, accessibility, best practices and SEO 1.00. LCP is now the Overview text, which waits for one file read.

## Consequences

- One more dependency set (`monaco-editor`, `@monaco-editor/react`, `esbuild-wasm`), same versions as DSA.
- The old `#/<topic>/problem` and `output` hashes redirect to `overview` and `run`.
- Reverse: restore the old `playground/*.tsx` from git.
