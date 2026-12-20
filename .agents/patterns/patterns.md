# Authoring Patterns & Topic Inventory

## How to Add a New Topic

1. **Create implementation:** `src/<group>/<name>.ts` (`core`, `polyfills`, or `patterns`).
   - Export both named symbol(s) and `export default` so tests, `src/index.ts`, and `playground/introspect.ts` all work seamlessly.
   - Keep modules pure at import time (no top-level calls, timers, or `console.log`).
   - Add interview-grade JSDoc + inline/trailing terminology notes (see [interview-practice.md](../interview/interview-practice.md)).
2. **Create demo sidecar (recommended for async/timing/multi-case topics):** `src/<group>/<name>.demo.ts`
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
3. **Create Vitest suite:** `src/__tests__/<name>.test.ts`
   - Import from `../<group>/<name>.js` (note the `.js` extension).
   - Use `vi.useFakeTimers()` + `await vi.advanceTimersByTimeAsync(ms)` (and `vi.restoreAllMocks()` in `afterEach`) for deterministic timer/async tests.
   - For concurrency tests, use a `createDeferred<T>()` helper to control exact resolution/rejection timing.
4. **Re-export in barrel (if public library API):** Add to [src/index.ts](../../src/index.ts).
5. **Verify:**
   - `npx vitest run src/__tests__/<name>.test.ts` (and `pnpm test`)
   - `pnpm typecheck`
   - `pnpm build`

---

## Current Topic Inventory

| Group       | Module                 | Demo Sidecar                | Test Suite                  |
| ----------- | ---------------------- | --------------------------- | --------------------------- |
| `core`      | `curry.ts`             | `curry.demo.ts`             | `curry.test.ts`             |
| `core`      | `dataMerge.ts`         | `dataMerge.demo.ts`         | `dataMerge.test.ts`         |
| `core`      | `debounce.ts`          | `debounce.demo.ts`          | `debounce.test.ts`          |
| `core`      | `deepClone.ts`         | `deepClone.demo.ts`         | `deepClone.test.ts`         |
| `core`      | `deepEqual.ts`         | `deepEqual.demo.ts`         | `deepEqual.test.ts`         |
| `core`      | `generatorExamples.ts` | `generatorExamples.demo.ts` | `generatorExamples.test.ts` |
| `core`      | `memoize.ts`           | `memoize.demo.ts`           | `memoize.test.ts`           |
| `core`      | `promiseAllDemo.ts`    | `promiseAllDemo.demo.ts`    | _(covered via polyfill)_    |
| `core`      | `throttle.ts`          | `throttle.demo.ts`          | `throttle.test.ts`          |
| `polyfills` | `arrayFilter.ts`       | `arrayFilter.demo.ts`       | `arrayFilter.test.ts`       |
| `polyfills` | `arrayMap.ts`          | `arrayMap.demo.ts`          | `arrayMap.test.ts`          |
| `polyfills` | `arrayReduce.ts`       | `arrayReduce.demo.ts`       | `arrayReduce.test.ts`       |
| `polyfills` | `classNames.ts`        | `classNames.demo.ts`        | `classNames.test.ts`        |
| `polyfills` | `flatten.ts`           | `flatten.demo.ts`           | `flatten.test.ts`           |
| `polyfills` | `promiseAll.ts`        | `promiseAll.demo.ts`        | `promiseAll.test.ts`        |
| `polyfills` | `promiseAny.ts`        | `promiseAny.demo.ts`        | `promiseAny.test.ts`        |
| `patterns`  | `AsynTaskQueue.ts`     | `AsynTaskQueue.demo.ts`     | `AsynTaskQueue.test.ts`     |
| `core`      | `compose.ts`           | `compose.demo.ts`           | `compose.test.ts`           |
| `core`      | `partial.ts`           | `partial.demo.ts`           | `partial.test.ts`           |
| `core`      | `retry.ts`             | `retry.demo.ts`             | `retry.test.ts`             |
| `core`      | `fetchWithTimeout.ts`  | `fetchWithTimeout.demo.ts`  | `fetchWithTimeout.test.ts`  |
| `core`      | `deepFreeze.ts`        | `deepFreeze.demo.ts`        | `deepFreeze.test.ts`        |
| `core`      | `immutableUpdate.ts`   | `immutableUpdate.demo.ts`   | `immutableUpdate.test.ts`   |
| `core`      | `excludeItems.ts`      | `excludeItems.demo.ts`      | `excludeItems.test.ts`      |
| `core`      | `timers.ts`            | `timers.demo.ts`            | `timers.test.ts`            |
| `core`      | `cssChain.ts`          | `cssChain.demo.ts`          | `cssChain.test.ts`          |
| `core`      | `eventLoopOrder.ts`    | `eventLoopOrder.demo.ts`    | `eventLoopOrder.test.ts`    |
| `patterns`  | `EventEmitter.ts`      | `EventEmitter.demo.ts`      | `EventEmitter.test.ts`      |
| `patterns`  | `lru.ts`               | `lru.demo.ts`               | `lru.test.ts`               |
| `patterns`  | `singleton.ts`         | `singleton.demo.ts`         | `singleton.test.ts`         |
| `patterns`  | `factory.ts`           | `factory.demo.ts`           | `factory.test.ts`           |
| `patterns`  | `decorator.ts`         | `decorator.demo.ts`         | `decorator.test.ts`         |
| `patterns`  | `modulePattern.ts`     | `modulePattern.demo.ts`     | `modulePattern.test.ts`     |
| `patterns`  | `objectCreation.ts`    | `objectCreation.demo.ts`    | `objectCreation.test.ts`    |
