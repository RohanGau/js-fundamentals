# Authoring Patterns & Topic Inventory

## How to Add a New Topic

1. **Create implementation:** `src/<group>/<name>/<name>.ts` (`core`, `polyfills`, or `patterns`).
   - Export both named symbol(s) and `export default` so tests, `src/index.ts`, and `playground/introspect.ts` all work seamlessly.
   - Keep modules pure at import time (no top-level calls, timers, or `console.log`).
   - Add interview-grade JSDoc + inline/trailing terminology notes (see [interview-practice.md](../interview/interview-practice.md)).
2. **Create demo sidecar (recommended for async/timing/multi-case topics):** `src/<group>/<name>/<name>.demo.ts`
   ```ts
   import { defineDemo } from '@pg/demo';
   import { myTopic } from './myTopic.js';

   export default defineDemo({
     title: 'myTopic — concise summary',
     cases: [
       {
         label: 'handles async timing',
         async run({ log, wait }) {
           log('start');
           await wait(50);
           return myTopic();
         },
       },
     ],
   });
   ```
3. **Create Vitest suite:** `src/<group>/<name>/<name>.test.ts`
   - Import from `./<name>.js` (note the `.js` extension).
   - Use `vi.useFakeTimers()` + `await vi.advanceTimersByTimeAsync(ms)` (and `vi.restoreAllMocks()` in `afterEach`) for deterministic timer/async tests.
   - For concurrency tests, use a `createDeferred<T>()` helper to control exact resolution/rejection timing.
4. **Add `approach.md` (and `visualizer.html` for time/ordering topics)** beside the code: what it is, interview pitch, runtime mechanics, TS choices, complexity, pitfalls, follow-ups. The playground **Approach** tab picks both up by glob; no registration.
5. **Add a row to `docs/TRACKER.md`** (`wip`, then `done` once tests pass).
6. **Re-export in barrel (if public library API):** Add to [src/index.ts](../../src/index.ts).
7. **Verify:**
   - `npx vitest run src/<group>/<name>/<name>.test.ts` (and `pnpm test`)
   - `pnpm typecheck`
   - `pnpm build` (playground; `pnpm build:lib` for the tsc library)

---

## Current Topic Inventory

The inventory lives in [docs/TRACKER.md](../../docs/TRACKER.md): one row per topic folder `src/<group>/<name>/` (each holds `<name>.ts`, `<name>.test.ts`, `<name>.demo.ts`). Keep it there so it cannot drift from this guide.
