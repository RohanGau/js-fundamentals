# fetchWithTimeout

This note maps to [`fetchWithTimeout.ts`](./fetchWithTimeout.ts). Tests: [`fetchWithTimeout.test.ts`](./fetchWithTimeout.test.ts). Runnable cases: [`fetchWithTimeout.demo.ts`](./fetchWithTimeout.demo.ts).

## 1. What it is

A `fetch` wrapper that rejects with a clear error after `ms` milliseconds.

## 2. 30-second interview pitch

> `fetch` never times out by itself. I create an `AbortController`, start a timer that sets a flag and calls `abort()`, pass `signal` to `fetch`, and always clear the timer in `finally`. If the abort fired, I throw a `TimeoutError` so callers can tell a timeout from a network failure.

## 3. Runtime mechanics

- `abort()` makes the pending `fetch` reject with an `AbortError`. A `timedOut` flag lets the `catch` block turn that into `TimeoutError` instead of mixing it with a caller-initiated abort.
- `finally` clears the timer on success, failure and timeout, so no timer keeps the process alive.
- `await` inside `try` makes the rejection land in this `catch`, not in the caller.
- Note: the timeout covers headers only. Once `fetch` resolves, reading the body (`res.json()`) is not covered.
- A non-2xx response still resolves (`res.ok` is false); this function does not turn it into an error.

## 4. TypeScript choices

- `fetchImpl: typeof fetch = fetch` makes the dependency injectable for tests with no network or global patching.
- `init: RequestInit = {}` is spread with `signal` overriding any caller signal. A real version merges signals (`AbortSignal.any`).
- `TimeoutError extends Error` with `name` set, so `instanceof` and `error.name` both work.

## 5. Complexity

- Time: O(1) overhead. Space: O(1): one controller and one timer.

## 6. Pitfalls

- Forgetting to call `controller.abort()` (the original referenced it without calling).
- Leaking the timer when the request wins.
- Overriding a caller-provided `signal` silently.
- A timeout does not stop the server from doing the work; only the client gives up.

## 7. Follow-up questions

- How do you combine a user cancel signal with a timeout? (`AbortSignal.any([user, AbortSignal.timeout(ms)])`.)
- Why not `Promise.race` with a timer? (The request keeps running and the timer leaks.)
- How would you add retries? (See `retry`.)
