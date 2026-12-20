# retry with delay and backoff

This note maps to [`retry.ts`](./retry.ts). Tests: [`retry.test.ts`](./retry.test.ts). Runnable cases: [`retry.demo.ts`](./retry.demo.ts). Step through it in [`visualizer.html`](./visualizer.html).

## 1. What it is

A retry helper for flaky async work, with fixed or exponential delay and an early-stop hook for non-retryable errors such as HTTP 4xx.

## 2. 30-second interview pitch

> Run an async function in a loop. On failure, stop if the retries are used up or `shouldRetry` says no, otherwise wait and try again, multiplying the wait by `backoff`. Resolve with the first success and rethrow the LAST error. `fn` runs at most `retries + 1` times and waits happen only between attempts.

## 3. Runtime mechanics

- `return await fn()` inside `try`: the `await` makes a rejection land in this `catch`. A bare `return fn()` would hand the rejection to the caller and skip the retry.
- The loop is iterative, not recursive, so there is no growing call stack or promise chain.
- The wait uses `setTimeout` wrapped in a promise (`sleep`), so other work runs during the wait.
- A falsy resolved value counts as success. The original treated `0`, `''` and `false` as a failure.
- Invalid `retries` (negative or not an integer) throws `RangeError` before any attempt.

## 4. TypeScript choices

- `retry<T>(fn: () => Promise<T>, options?: RetryOptions): Promise<T>` keeps the result type.
- `fn` is a thunk (`() => Promise<T>`), not a promise, because each attempt needs a fresh call. A promise would already be running.
- `error` in `catch` is `unknown`; `shouldRetry(error: unknown, attempt: number)` forces callers to narrow it.
- Options use destructured defaults, so each field is independently optional.

## 5. Complexity

- Time: up to `retries + 1` calls and a total wait of `delay * (1 + b + b^2 + ...)`. Space: O(1).

## 6. Pitfalls

- Retrying non-idempotent requests (POST) can duplicate side effects.
- No jitter: many clients retry at the same moment (thundering herd). Add random jitter.
- No cap on the wait; exponential backoff grows fast. Add `maxDelayMs`.
- No cancellation; add an `AbortSignal`.
- Retrying on every error includes bugs and 4xx; use `shouldRetry`.

## 7. Follow-up questions

- Add jitter, a max delay and an abort signal.
- Retry versus circuit breaker: when does each help?
- How do you test it without waiting? (Fake timers and `advanceTimersByTimeAsync`.)
