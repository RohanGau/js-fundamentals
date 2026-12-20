# debounce

This note maps to [`debounce.ts`](./debounce.ts). Tests: [`debounce.test.ts`](./debounce.test.ts). Runnable cases: [`debounce.demo.ts`](./debounce.demo.ts). Step through it in [`visualizer.html`](./visualizer.html).

## 1. What it is

A rate limiter that collapses a burst of calls into one, fired on the trailing edge after the burst ends.

## 2. 30-second interview pitch

> debounce delays calling `fn` until `wait` ms have passed with no new call. Every call clears the pending timer and starts a new one, so a burst produces one call after the last event. I keep `this` and arguments of the last call and expose `cancel` to clear the timer. Use it for search-as-you-type and resize handlers.

## 3. Runtime mechanics

- State is one variable, `timeoutId`, in the closure. A call clears it (if set) and schedules a new `setTimeout`.
- When the timer fires it resets `timeoutId` to `null` and runs `fn.apply(this, args)`, with the `this` and arguments of the LAST call.
- `cancel()` clears the timer and nulls the id, so a pending call never runs.
- The callback is a macrotask. Nothing runs between calls, so there is no race inside the closure.

## 4. TypeScript choices

- `TArgs extends unknown[]` is a variadic tuple type: the debounced function keeps the exact parameter list and autocomplete of `fn`, instead of `any[]`.
- `fn: (...args: TArgs) => unknown` accepts any return type, which is ignored.
- `ReturnType<typeof setTimeout>` is portable between browser (`number`) and Node (`Timeout`).
- `this: unknown` is a fake parameter, erased at compile time, so `noImplicitThis` passes and `apply(this, args)` stays typed.
- `DebouncedFunction` is a callable interface: a call signature plus a `cancel` property. The `as` assertion bridges the moment before `cancel` is attached; `Object.assign(fn, { cancel })` avoids it.

## 5. Complexity

- Time: O(1) per call. Space: O(1) (one timer id).

## 6. Pitfalls

- It is trailing-edge only: the first call is delayed too. A leading option needs a flag.
- Under constant input faster than `wait`, `fn` never runs. Add `maxWait` if it must run eventually.
- Forgetting `cancel()` on unmount lets a pending call run after teardown (React effect cleanup).
- Creating a new debounced function on every render breaks the shared timer.

## 7. Follow-up questions

- Debounce versus throttle: when each? (See `throttle`.)
- Add `leading`/`trailing` options and a `maxWait`. How does lodash do it?
- Add `flush` (see `debounceFlush`) and a returned promise.
- How do you test it? (Fake timers and `advanceTimersByTimeAsync`.)
