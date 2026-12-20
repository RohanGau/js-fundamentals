# Async Task Queue (bounded concurrency)

Code: [`AsynTaskQueue.ts`](./AsynTaskQueue.ts), tests: [`AsynTaskQueue.test.ts`](./AsynTaskQueue.test.ts), watch the slots fill in [`visualizer.html`](./visualizer.html).

## 1. What it is

Runs async tasks in FIFO order while guaranteeing `runningCount <= concurrency`. A task is a lazy thunk `() => Promise<T>`, so nothing starts until a slot is free.

## 2. 30-second interview pitch

> "Promises are eager, so I accept thunks, not promises. `queueTask` pushes to an array and calls a synchronous `processQueue` pump: while there are tasks and free slots, shift one, increment `activeCount` before any `await`, and hand it to an async worker. The worker's `finally` decrements the counter and pumps again, so a freed slot is refilled immediately instead of waiting for a whole batch like `Promise.all` chunking would."

## 3. Runtime mechanics

- The pump is synchronous, so many `queueTask` calls in one tick cannot overshoot the limit: the counter is bumped before yielding.
- `executeTask` awaits inside `try/catch/finally`. Rejections and synchronous throws inside the thunk are both caught, so a failing task never leaks a slot.
- `finally` runs as a microtask continuation, then calls `processQueue()` to backfill.
- With concurrency 2 and tasks t1 (slow), t2 (fast), t3: t3 starts as soon as t2 finishes, not when t1 does.

## 4. TypeScript typing choices

- `type Task<T = unknown> = () => Promise<T>`, with a default so heterogeneous queues stay safe without `any`.
- Generic class `AsyncTaskQueue<T>`; `private readonly` for internals; read-only getters `pendingCount` / `runningCount`.
- `shift()` returns `Task<T> | undefined`, narrowed with a guard instead of `!`.
- Constructor validates with `RangeError`, allowing `Infinity` for unbounded.

## 5. Complexity

- enqueue O(1) amortized; `Array.shift()` is O(n), fine for hundreds of tasks. For 10k+ pending use a head index, ring buffer or linked list for O(1) dequeue.
- Space O(pending tasks).

## 6. Pitfalls

- Passing promises instead of thunks: work already started.
- Incrementing the counter after an `await`: races overshoot the cap.
- Not using `finally`: a throwing task permanently loses a slot.
- Awaiting inside the `while` pump: only one task starts per call.
- Concurrency `0`, `NaN` or `1.5` silently deadlock or misbehave: validate.
- `void` on the worker call is intentional; its errors are handled inside.

## 7. Follow-up questions

- Return a `Promise<T>` per task (store resolve/reject next to the thunk).
- Cancellation with `AbortSignal` for queued tasks.
- `onIdle()` / drain hook.
- Add rate limiting (token bucket) alongside concurrency.
- Priorities, retries with backoff, and fairness.
- Compare with `p-limit`, `Promise.all` chunking, and `Promise.allSettled`.
