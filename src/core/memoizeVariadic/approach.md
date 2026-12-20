# memoize for any number of arguments

This note maps to [`memoizeVariadic.ts`](./memoizeVariadic.ts). Tests: [`memoizeVariadic.test.ts`](./memoizeVariadic.test.ts). Runnable cases: [`memoizeVariadic.demo.ts`](./memoizeVariadic.demo.ts).

## 1. What it is

Memoization for functions of several arguments, built on top of the single-argument idea in `memoize`.

## 2. 30-second interview pitch

> Store results in a trie of `Map`s, one level per argument, so the argument LIST is compared by identity. No `JSON.stringify`: it collapses `undefined` and functions, throws on cycles and BigInt, and treats `{a:1}` and another `{a:1}` as the same key. A `resolver` can pick a custom key, `clear()` resets, and `this` is forwarded.

## 3. Runtime mechanics

- Each argument is one hop in the trie. The node at the end has `has` and `value`, so a cached `0`, `''`, `false`, `null` or `undefined` is still a hit (the original `if (cache[key])` re-ran on falsy values).
- If `fn` throws, nothing is cached, so the next call tries again.
- `Map` keys use SameValueZero: `NaN` matches `NaN`.
- A `resolver` replaces the argument list by one key part, which allows value-based keys for objects.

## 4. TypeScript choices

- `Memoized<A, R>` is a callable interface with `clear()`, and `this: unknown` on the signature.
- `A extends unknown[]` keeps the argument tuple types.
- `resolver?: (...args: A) => unknown` shares the argument types.

## 5. Complexity

- Time: O(k) lookup for k arguments. Space: grows with distinct keys; there is no eviction (see `lru` in patterns for a bounded cache).

## 6. Pitfalls

- Objects as keys match by reference only.
- Strong references keep arguments alive; use `WeakMap` nodes for object arguments if memory matters.
- Calls with different argument counts take different trie paths, so `f(1)` and `f(1, undefined)` are different keys.
- Impure functions return stale results.

## 7. Follow-up questions

- How would you add a size limit or TTL?
- How would you cache promises and evict on rejection?
- Compare the trie with a joined string key.
