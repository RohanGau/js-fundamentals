# poll (repeat until a condition)

This note maps to [`poll.ts`](./poll.ts). Tests: [`poll.test.ts`](./poll.test.ts). Runnable cases: [`poll.demo.ts`](./poll.demo.ts).

## 1. What it is

Polling for a job status or a resource that becomes ready, with a cap and cancellation.

## 2. 30-second interview pitch

> Call an async task, check `until(result)`, and if it is not done wait `intervalMs` and call it again. I use recursive `setTimeout`, so the wait starts AFTER the task finishes and at most one task is in flight. It supports `maxAttempts` and an `AbortSignal`, and clears the timer and the abort listener on every exit path.

## 3. Runtime mechanics

- `run(attempt)` awaits the task, then decides: resolve, reject with `PollTimeoutError`, or schedule the next run.
- `finish` runs once (the `settled` flag), clears the timer and removes the abort listener. This prevents leaks and double settlement.
- If the signal aborts while the task is in flight, the late result is ignored (`if (settled) return`).
- A task that throws rejects the poll; there is no retry here (combine with `retry` if needed).
- An already aborted signal rejects before the first call.

## 4. TypeScript choices

- `poll<T>` returns `Promise<T>`, the type of the last result.
- `PollOptions<T>` types `until(result: T, attempt: number)`.
- `PollTimeoutError` carries the attempt count as a `readonly` parameter property.
- Defaults live in the destructuring: `maxAttempts = Infinity`, `until = () => true`.

## 5. Complexity

- Time: attempts times (task time + interval). Space: O(1).

## 6. Pitfalls

- `setInterval` can overlap slow tasks; recursive `setTimeout` cannot.
- The original `stop` used `clearInterval` on a `setTimeout` id.
- No backoff or jitter; many clients polling together can overload a server.
- Aborting does not cancel the in-flight task itself unless the task also receives the signal.

## 7. Follow-up questions

- How would you add backoff or switch to server-sent events or WebSockets?
- How do you pause polling when the tab is hidden? (`visibilitychange`.)
- How would you test it? (Fake timers, `AbortController`.)
