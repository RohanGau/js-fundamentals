# Timer utilities

This note maps to [`timers.ts`](./timers.ts). Tests: [`timers.test.ts`](./timers.test.ts). Runnable cases: [`timers.demo.ts`](./timers.demo.ts).

## 1. What it is

Interval and timeout helpers with deterministic cleanup.

## 2. 30-second interview pitch

> Two small tools. `setIntervalWithTimeout` builds `setInterval` from recursive `setTimeout`, scheduling the next tick only after the callback finishes, so slow callbacks never overlap. `TimerRegistry` wraps `setTimeout` and remembers each id so `clearAll()` cancels everything pending, which answers the "clear all timeouts" question without patching globals.

## 3. Runtime mechanics

- Recursive `setTimeout`: each tick is a new macrotask scheduled at the end of the previous one. Real spacing is `ms` plus the callback time, with no catch-up bursts.
- `setInterval` queues ticks on a fixed schedule; a slow callback can run back to back.
- The returned function sets `stopped` and clears the current handle, so a clear from inside the callback also works because the loop checks `stopped` before rescheduling.
- `TimerRegistry` stores ids in a `Set`, removes an id when its timer fires, and exposes `pending` for tests and leak checks.

## 4. TypeScript choices

- `type Handle = ReturnType<typeof setTimeout>` works in both browser and Node.
- `private readonly ids` is compile-time privacy; use `#ids` for runtime privacy.
- The returned cancel function type is `() => void`, so the API has no extra handle type to learn.

## 5. Complexity

- Time: O(1) per schedule or clear, O(n) for `clearAll`. Space: O(n) pending ids.

## 6. Pitfalls

- Not removing fired ids makes the registry grow forever (original bug).
- The original `clearAllTimeout` called itself instead of `clearTimeout` (infinite recursion).
- Monkey-patching `window.setTimeout` is global and hard to test; an explicit registry is better.
- Timers are clamped (about 4 ms when nested, and at least 1 s in background tabs).

## 7. Follow-up questions

- Why not `setInterval`? When is it fine?
- How would you align ticks to a clock without drift? (Compare to `Date.now()` or `performance.now()`.)
- How would you do this with `requestAnimationFrame`?
