/**
 * # AsyncTaskQueue — Bounded-Concurrency FIFO Task Queue
 *
 * Schedules asynchronous tasks (`() => Promise<T>`) with a strict upper bound
 * on how many tasks run concurrently (`activeCount <= concurrency`).
 *
 * - Tasks execute in **FIFO** enqueue order.
 * - A task does **not** start until a concurrency slot is free (lazy thunk).
 * - Failures (async rejections or synchronous throws) are isolated per task
 *   so one failed task never leaks a slot or stalls remaining queued work.
 */

// 1. Generic Type Alias with Default + Lazy Thunk Signature
// What it is: A type alias parameterized by `T` (defaulting to `unknown`). The
// function signature `() => Promise<T>` is a zero-argument thunk returning a Promise.
// How to explain it: "In JavaScript, Promises are eager—their executor starts
// running the moment `new Promise(...)` is constructed. Modeling a task as a thunk
// `() => Promise<T>` keeps execution lazy until the queue pulls it, and defaulting
// `T = unknown` gives callers type safety without falling back to unsafe `any`."
export type Task<T = unknown> = () => Promise<T>;

// 2. Generic Class
// What it is: Parameterizes the queue instance by result type `T` and threads `T`
// into `queue` and `queueTask`.
// How to explain it: "A generic class lets callers enforce a uniform task result
// type like `new AsyncTaskQueue<string>(2)` while still allowing heterogeneous
// queues via the `unknown` default."
export class AsyncTaskQueue<T = unknown> {
  // 3. `private` vs ES `#private` & `readonly` Reference
  // What it is: `private` enforces encapsulation at TypeScript compile time
  // (erased in emitted JS, unlike ES `#queue` runtime private fields). `readonly`
  // prevents reassigning `this.queue = ...` while still allowing `.push()`/`.shift()`.
  // How to explain it: "Internal scheduling state must never be mutated externally,
  // or `activeCount` and FIFO ordering invariants could break."
  private readonly queue: Task<T>[] = [];

  // 4. Immutable Configuration Property (`readonly`)
  // What it is: Can only be assigned at declaration or inside `constructor`.
  // How to explain it: "Communicates and enforces at compile time that the
  // concurrency cap is fixed for the lifetime of the queue instance."
  private readonly concurrency: number;

  // 5. Type Inference on Primitives
  // What it is: TypeScript infers `number` directly from `= 0`.
  private activeCount = 0;

  // 6. Default Parameter + Defensive Invariant Guard
  // What it is: Defaults `concurrency` to `1` (strict serial / mutex execution)
  // and validates bounds up front using `RangeError`.
  // How to explain it: "Without validating `concurrency`, passing `0`, `-1`, `NaN`,
  // or `1.5` would silently deadlock the queue or allow fractional behavior. Failing
  // fast with `RangeError` protects the `activeCount <= concurrency` invariant
  // while still permitting `Infinity` for unbounded parallelism."
  constructor(concurrency: number = 1) {
    if (
      Number.isNaN(concurrency) ||
      concurrency < 1 ||
      (!Number.isInteger(concurrency) && concurrency !== Infinity)
    ) {
      throw new RangeError(
        `concurrency must be a positive integer >= 1 (or Infinity), received ${concurrency}`,
      );
    }
    this.concurrency = concurrency;
  }

  // 7. Read-Only Getters (Controlled Observability)
  // What it is: ES getter accessors exposing queue depth and in-flight count.
  // How to explain it: "Exposes read-only observability without leaking mutable
  // references to the internal array or counter."
  get pendingCount(): number {
    return this.queue.length;
  }

  get runningCount(): number {
    return this.activeCount;
  }

  // 8. `void` Return Contract (Fire-and-Forget Enqueue)
  // What it is: Appends a task thunk to the FIFO tail in O(1) amortized time
  // and immediately triggers the synchronous scheduler.
  // How to explain it: "`queueTask` returns `void` for fire-and-forget queueing;
  // in a production extension we can return `Promise<T>` by wrapping each task
  // with a deferred resolver so callers can `await` individual results."
  queueTask(task: Task<T>): void {
    this.queue.push(task);
    this.processQueue();
  }

  // 9. Non-Blocking Synchronous Scheduler (`while` + `void` Fire-and-Forget)
  // What it is: Loops synchronously while slots and queued tasks exist, delegating
  // each task's async lifecycle to `executeTask`.
  // How to explain it: "If `await nextTask()` lived directly inside this `while`
  // loop, a single `processQueue()` call would suspend after starting just one task.
  // Delegating to `executeTask` lets `processQueue()` backfill all open slots up to
  // `concurrency` synchronously before yielding to the microtask queue."
  private processQueue(): void {
    while (this.queue.length > 0 && this.activeCount < this.concurrency) {
      // 10. Union Narrowing / Type Guard (`Task<T> | undefined` -> `Task<T>`)
      // What it is: Under `strictNullChecks`, `Array.prototype.shift()` returns
      // `Task<T> | undefined`. The `if (!nextTask) return;` guard narrows it safely.
      // How to explain it: "TypeScript doesn't narrow `shift()` from an earlier
      // `length > 0` check, so an explicit guard avoids an unsafe `!` assertion."
      const nextTask: Task<T> | undefined = this.queue.shift();
      if (!nextTask) return;

      // 11. Critical Synchronous State Increment + `void` Promise Marker
      // What it is: Increments `activeCount` synchronously BEFORE any `await` runs,
      // and uses `void` to signal the returned Promise is intentionally unawaited here.
      // How to explain it: "Incrementing `activeCount` before yielding guarantees two
      // synchronous `queueTask()` calls never overshoot the concurrency limit."
      this.activeCount++;
      void this.executeTask(nextTask);
    }
  }

  // 12. Isolated Async Worker (`async`/`await` + `try`/`catch`/`finally`)
  // What it is: Every `async` function returns a `Promise<void>` and pauses only its
  // own execution frame at `await task()`, scheduling resumption as a microtask.
  // How to explain it: "`await task()` catches both async Promise rejections and
  // synchronous throws inside `task()`. The `finally` block guarantees `activeCount`
  // is decremented even on failure and calls `processQueue()` to backfill the freed
  // slot immediately—giving higher throughput than `Promise.all` batch chunking."
  private async executeTask(task: Task<T>): Promise<void> {
    try {
      const result = await task();
      console.log("Task completed with result:", result);
    } catch (error) {
      console.log("Error executing task", error);
    } finally {
      this.activeCount--;
      this.processQueue();
    }
  }
}

export default AsyncTaskQueue;

// ## 1) Event Loop & Concurrency Mental Model (`concurrency = 2`)
//
// 1. `queueTask(t1)` -> `queue` `[t1]` -> `processQueue()` shifts `t1`, sets `activeCount = 1`, calls `executeTask(t1)` which pauses at `await t1()`.
// 2. `queueTask(t2)` -> `queue` `[t2]` -> `processQueue()` shifts `t2`, sets `activeCount = 2`, calls `executeTask(t2)` which pauses at `await t2()`.
// 3. `queueTask(t3)` -> `queue` `[t3]` -> `activeCount < concurrency` is `false`, so `t3` stays queued.
// 4. When `t2` finishes first (even if `t1` is slower), `executeTask(t2)`'s `finally` runs as a **microtask**, decrements `activeCount` to `1`, and calls `processQueue()`, immediately starting `t3`.
//
// ---
//
// ## 2) Complexity & Data-Structure Trade-Off
//
// * `push()` is **$O(1)$ amortized**; `shift()` is **$O(n)$** because remaining array elements re-index.
// * Fine for typical frontend queues (tens/hundreds of tasks). At high throughput (10k+ pending tasks), replace `shift()` with a **head-index pointer** (periodic slice compaction) or a **linked list / circular ring buffer** for **$O(1)$** dequeue.
//
// ---
//
// ## 3) Senior 7+ YOE Follow-Up Extensions
//
// * **Caller handle (`Promise<T>`):** Return a `Promise<T>` from `queueTask(task)` by capturing `(resolve, reject)` alongside `task` in the queue entry.
// * **Cancellation:** Accept an optional `AbortSignal` so queued (not-yet-started) tasks reject immediately without consuming a slot.
// * **Drain / Idle hook:** Add `onIdle(): Promise<void>` resolving when `pendingCount === 0 && runningCount === 0`.
// * **Dynamic concurrency / Rate limiting:** Combine max concurrency with a token bucket or minimum interval when APIs impose both concurrent-connection and requests-per-second caps.
//
// ---
//
// ## 4) 3-Line Interview Recall Cheat Sheet
//
// * **Lazy vs. Eager:** Accept `() => Promise<T>` thunks, never raw `Promise<T>`, so execution waits for a free slot.
// * **Concurrency Gate:** Increment `activeCount` **synchronously** before `await`; decrement and pump `processQueue()` inside `finally`.
// * **Continuous Backfill:** Decouple the synchronous `while` pump from `async executeTask()` so freed slots are refilled immediately instead of waiting on fixed batches.
