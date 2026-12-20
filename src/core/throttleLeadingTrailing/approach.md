# throttle with leading and trailing edges

This note maps to [`throttleLeadingTrailing.ts`](./throttleLeadingTrailing.ts). Tests: [`throttleLeadingTrailing.test.ts`](./throttleLeadingTrailing.test.ts). Runnable cases: [`throttleLeadingTrailing.demo.ts`](./throttleLeadingTrailing.demo.ts).

## 1. What it is

A throttle that can fire on the leading edge, the trailing edge or both, like lodash `throttle`.

## 2. 30-second interview pitch

> The first call of a burst runs at once (leading). Calls inside the window only remember their latest `this` and arguments. When the window closes, one trailing call runs with those, and it opens a new window, so two runs are never closer than `wait`. `cancel` drops the pending trailing call. Compare with `throttle`, which has the leading edge only.

## 3. Runtime mechanics

- One timer is the window. `timer === undefined` means idle. A call while idle starts a window and, if `leading`, runs now; otherwise it stores its arguments.
- Calls while a window is open overwrite `pendingArgs` and `pendingThis`, so the trailing run sees the LAST call, with its own `this`.
- On timer expiry the trailing run copies and clears the stored values first, runs `fn`, then calls `startWindow()` again so spacing stays at least `wait`.
- With `leading: false` and `trailing: false`, `fn` never runs.

## 4. TypeScript choices

- `A extends unknown[]` keeps the argument tuple. `Throttled<A>` is a callable interface with `cancel`.
- `fn: (this: unknown, ...args: A) => void` types `this` explicitly.
- The options object has defaults in the destructuring pattern, so `{}` and omission both work.

## 5. Complexity

- Time and space: O(1) per call.

## 6. Pitfalls

- Capturing `this` or arguments once (the first call) instead of the last (original bug).
- A trailing run that does not open a new window can run twice within `wait`.
- Forgetting `cancel()` on unmount leaves a pending trailing call.

## 7. Follow-up questions

- Throttle versus debounce with `leading`/`trailing` options: how do they relate?
- How would you add `maxWait` to debounce using this?
- Timestamps or timers: which is easier to test?
