# Event loop order (microtasks vs macrotasks)

This note maps to [`eventLoopOrder.ts`](./eventLoopOrder.ts). Tests: [`eventLoopOrder.test.ts`](./eventLoopOrder.test.ts). Runnable cases: [`eventLoopOrder.demo.ts`](./eventLoopOrder.demo.ts). Step through it in [`visualizer.html`](./visualizer.html).

## 1. What it is

Six scenarios that predict log order for code mixing synchronous statements, promises and timers. Each returns the ordered log, so the answer is testable.

## 2. 30-second interview pitch

> The runtime runs the current script to the end, then drains the whole microtask queue (promise reactions, `queueMicrotask`) including microtasks queued while draining, then runs ONE macrotask (a timer callback) and repeats. So a resolved promise always beats `setTimeout(0)`, and the Promise executor itself is synchronous.

## 3. Runtime mechanics

- Order of work: synchronous script, then microtask checkpoint, then one macrotask, then the microtask checkpoint again.
- `new Promise(executor)` calls the executor synchronously. `then` callbacks always run later, as microtasks, even on an already resolved promise.
- A timer scheduled from inside a timer goes to the back of the macrotask queue, behind timers that were already waiting.
- A microtask queued inside a timer callback runs right after that callback, before the next timer.
- `setTimeout(fn, 0)` is not instant: browsers clamp nested timers to about 4 ms, and the callback still waits for the current task and all microtasks.
- `await x` splits the function: code after it is a microtask continuation.

## 4. TypeScript choices

- `Scenario = () => Promise<string[]>` makes every scenario testable without console output.
- `satisfies Record<string, Scenario>` checks every entry while keeping the exact key names for autocomplete.
- The `flush` helper waits 5 ms with a timer so all earlier zero-delay timers and their microtasks finish first.

## 5. Complexity

- Time: not applicable; the point is ordering. The queues are FIFO, so each task is O(1) to schedule.

## 6. Pitfalls

- Treating promises as asynchronous at construction: the executor body runs synchronously.
- A microtask loop that keeps queueing microtasks starves timers and rendering.
- Node has extra phases and `process.nextTick` (runs before promise microtasks) and `setImmediate`; browsers have `requestAnimationFrame` before paint.
- Assuming timer order equals delay order: equal delays run in call order, different delays run by due time.

## 7. Follow-up questions

- Where does `async/await` fit? (Continuations are microtasks.)
- What is the order of `process.nextTick`, `Promise.then`, `setTimeout` and `setImmediate` in Node?
- How do you yield to the browser during a long task? (`setTimeout`, `scheduler.yield`, or `requestIdleCallback`.)
- What does `queueMicrotask` give that `Promise.resolve().then` does not? (Errors reported as uncaught, no promise.)
