# memoize

This note maps to [`memoize.ts`](./memoize.ts). Tests: [`memoize.test.ts`](./memoize.test.ts). Runnable cases: [`memoize.demo.ts`](./memoize.demo.ts). Step through it in [`visualizer.html`](./visualizer.html).

## 1. What it is

Cache the result of a pure single-argument function so repeated calls skip the work.

## 2. 30-second interview pitch

> memoize wraps a pure function with a `Map` from argument to result. A call checks the map, runs the function only on a miss, and stores the result. The key is the argument itself, so primitives match by value and objects match by reference. That is why I do not stringify the arguments.

## 3. Runtime mechanics

- The cache lives in a closure, so each memoized function has its own `Map`.
- `Map` uses SameValueZero: `NaN` matches `NaN`, and `0` and `-0` are the same key.
- It uses `has` before `get`, so a cached `undefined` or falsy result is still a hit. Checking `if (cache.get(arg))` would be wrong.
- Only the first call with a given argument runs `fn`; the cache never expires.

## 4. TypeScript choices

- `memoize<T, R>(fn: (arg: T) => R): (arg: T) => R` keeps the exact argument and result types.
- `Map<T, R>` states the key and value types; the `!` after `get` is safe because `has` was checked.
- Single argument only. For many arguments see `memoizeVariadic`.

## 5. Complexity

- Time: O(1) per cached call (average hash lookup), plus `fn` cost on a miss. Space: O(k) for k distinct arguments, unbounded.

## 6. Pitfalls

- Objects: a new `{ id: 1 }` literal is a new key every time, so it always misses.
- Unbounded growth: add a size limit (LRU) or a `WeakMap` for object keys.
- Impure functions (time, randomness, I/O) give stale answers.
- Async functions cache the promise, so a rejected promise stays cached unless you evict it.
- `this` is not forwarded in this version.

## 7. Follow-up questions

- How do you key multiple arguments? (Nested maps, or `JSON.stringify` with its limits.)
- How do you bound the cache? (LRU, TTL.)
- Where does memoization show up in React? (`useMemo`, `React.memo`, `reselect`.)
