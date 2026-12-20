# Project Context, Baseline & Environment Skills

## Baseline Status (Snapshot: 2026-12-05)

- **`pnpm test`:** **16/16 test files pass (85/85 tests)** (`debounce.test.ts` 7/7, `AsynTaskQueue.test.ts` 9/9).
- **`pnpm typecheck`:** Passes with 0 TypeScript errors across both `tsconfig.json` and `playground/tsconfig.json`.
- **`pnpm build`:** Passes (`tsc -p tsconfig.json` emits cleanly to `dist/`).
- **`src/patterns/AsynTaskQueue/AsynTaskQueue.ts`:** Exports `Task`, `AsyncTaskQueue`, and `default`; has [AsynTaskQueue.demo.ts](../../src/patterns/AsynTaskQueue/AsynTaskQueue.demo.ts) and 9/9 passing tests in [AsynTaskQueue.test.ts](../../src/patterns/AsynTaskQueue/AsynTaskQueue.test.ts).

---

## Known Open Cleanup Items

1. **`src/polyfills/flatten/flatten.ts` (Top-level side effects + unused helper):**
   - Lines 55–70 execute `flatten(...)` and `console.log(...)` at import time (polluting Vitest stdout).
   - `flattenV2` is unused and calls `flatten(curr)` instead of `flattenV2(curr)`.
2. **`src/core/deepEqual/deepEqual.ts` (Debug logging + edge cases):**
   - Line 6 `console.log("valueA :", ...)` prints during test runs.
   - Missing explicit `null` guard before `Object.keys(...)` and missing `hasOwnProperty` check (already documented in its own trailing markdown notes).
3. **`src/index.ts` (Barrel coverage):**
   - `AsynTaskQueue` (`./patterns/AsynTaskQueue/AsynTaskQueue.js`) is not yet re-exported from `src/index.ts`.
4. **Minor naming / typing cleanups:**
   - `src/patterns/AsynTaskQueue/AsynTaskQueue.ts` filename omits `c` in `Async` while the class is `AsyncTaskQueue` (demo & test match the filename so `registry.ts` binds them automatically).
   - `src/core/dataMerge/dataMerge.ts` uses boxed `String` instead of primitive `string`.
5. **Interview terminology documentation coverage:**
   - `AsynTaskQueue.ts`, `debounce.ts`, `deepEqual.ts`, and `deepClone.ts` have detailed explanation notes; the remaining modules still need full line-by-line / terminology notes added.

---

## Antigravity Environment Skills Relevant to This Repo

When working inside Antigravity, these installed skills complement this repository:

- **`modern-web-guidance`** — Mandatory for UI/DOM/CSS/accessibility/Vite React work inside `playground/`.
- **`agy-customizations` / `plugin`** — Authoring or extending workspace skills, rules, hooks, or plugins under `.agents/`.
- **`run-workflow`** — Fan-out multi-file refactors or audits (e.g., adding 7+ YOE terminology notes across all `src/` modules).
- **`generative_ui`** — Rendering interactive diagrams/visualizers in chat.
- **`automation` / `chrome-extensions`** — Available if expanding into browser extension or scheduled workflows.
