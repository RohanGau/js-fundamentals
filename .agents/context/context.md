# Project Context, Baseline & Environment Skills

## Baseline Status (Snapshot: 2026-12-05)

- **`npm run build`:** Passes (`tsc -p tsconfig.json` emits cleanly to `dist/`).
- **`src/patterns/AsynTaskQueue.ts`:** Exports `Task`, `AsyncTaskQueue`, and `default`; has [AsynTaskQueue.demo.ts](../../src/patterns/AsynTaskQueue.demo.ts) and 10/10 passing tests in [AsynTaskQueue.test.ts](../../src/__tests__/AsynTaskQueue.test.ts).
- **`npm test`:** 15/16 test files pass (79/84 tests); only `debounce.test.ts` fails (5/5).
- **`npm run check`:** 2 TypeScript errors (`TS2614`) in `debounce.test.ts` and `debounce.demo.ts`.

---

## Known Open Cleanup Items

1. **`src/core/debounce.ts` (Broken export + timer bug):**
   - Missing named `export` (`debounce.ts` only has `export default debounce;`), breaking `debounce.test.ts`, `debounce.demo.ts`, and `export * from "./core/debounce.js"` in `src/index.ts`.
   - Line 24 (`if(timeoutId !== null) return clearTimeout(timeoutId);`) sits outside `debounced(...)` instead of inside the closure before `setTimeout`.
2. **`src/polyfills/flatten.ts` (Top-level side effects + unused helper):**
   - Lines 55–70 execute `flatten(...)` and `console.log(...)` at import time (polluting Vitest stdout).
   - `flattenV2` is unused and calls `flatten(curr)` instead of `flattenV2(curr)`.
3. **`src/core/deepEqual.ts` (Debug logging + edge cases):**
   - Line 6 `console.log("valueA :", ...)` prints during test runs.
   - Missing explicit `null` guard before `Object.keys(...)` and missing `hasOwnProperty` check (already documented in its own trailing markdown notes).
4. **`src/index.ts` (Barrel coverage):**
   - `AsynTaskQueue` (`./patterns/AsynTaskQueue.js`) is not yet re-exported from `src/index.ts`.
5. **Minor naming / typing cleanups:**
   - `src/patterns/AsynTaskQueue.ts` filename omits `c` in `Async` while the class is `AsyncTaskQueue` (demo & test match the filename so `registry.ts` binds them automatically).
   - `src/core/dataMerge.ts` uses boxed `String` instead of primitive `string`.
6. **Interview terminology documentation coverage:**
   - `debounce.ts`, `deepEqual.ts`, and `deepClone.ts` have detailed explanation notes; the remaining modules still need full line-by-line / terminology notes added.

---

## Antigravity Environment Skills Relevant to This Repo

When working inside Antigravity, these installed skills complement this repository:

- **`modern-web-guidance`** — Mandatory for UI/DOM/CSS/accessibility/Vite React work inside `playground/`.
- **`agy-customizations` / `plugin`** — Authoring or extending workspace skills, rules, hooks, or plugins under `.agents/`.
- **`run-workflow`** — Fan-out multi-file refactors or audits (e.g., adding 7+ YOE terminology notes across all `src/` modules).
- **`generative_ui`** — Rendering interactive diagrams/visualizers in chat.
- **`automation` / `chrome-extensions`** — Available if expanding into browser extension or scheduled workflows.
