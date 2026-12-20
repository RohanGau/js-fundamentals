# throttle

This note maps to [`throttle.ts`](./throttle.ts). Tests: [`throttle.test.ts`](./throttle.test.ts). Runnable cases: [`throttle.demo.ts`](./throttle.demo.ts). Step through it in [`visualizer.html`](./visualizer.html).

## 1. What it is

A rate limiter that caps execution frequency (leading edge only).

## 2. 30-second interview pitch

> throttle lets `fn` run at most once per `wait` ms. The first call runs immediately and sets a flag; a timer clears the flag after `wait`, and calls in between are dropped. Use it for scroll, resize and mousemove handlers where steady updates matter.

## 3. Runtime mechanics

- `shouldThrottle` is a boolean in the closure. A call while it is true returns at once.
- On an allowed call the flag is set, a `setTimeout` is queued to clear it, and `fn` runs synchronously with the caller's `this` and arguments.
- Dropped calls are lost: there is no trailing call, so the final event of a burst may never be processed.
- The cooldown timer is scheduled before the call, so a call exactly at `wait` finds it already cleared.

## 4. TypeScript choices

- `T extends (...args: any[]) => void` constrains the input, and `Parameters<T>` types the arguments of the returned function.
- `this: unknown` allows method calls under `noImplicitThis`.
- The return type is not `T`; the wrapper returns nothing, because a dropped call has no value to return.

## 5. Complexity

- Time: O(1) per call. Space: O(1).

## 6. Pitfalls

- No trailing call: the last value in a burst can be lost. Add a `trailing` option for it.
- A thrown error in `fn` happens after the flag is set, so the cooldown still applies.
- No `cancel`, so the cooldown timer cannot be cleared on unmount.
- `setTimeout` drift means the interval is a minimum, not exact.

## 7. Follow-up questions

- Throttle versus debounce: give one UI example of each.
- Add `leading` and `trailing` options; how does `requestAnimationFrame` throttling differ?
- How would you implement it with timestamps instead of timers?
