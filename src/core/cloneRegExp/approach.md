# cloneRegExp

This note maps to [`cloneRegExp.ts`](./cloneRegExp.ts). Tests: [`cloneRegExp.test.ts`](./cloneRegExp.test.ts). Runnable cases: [`cloneRegExp.demo.ts`](./cloneRegExp.demo.ts).

## 1. What it is

A clone that avoids the shared `lastIndex` state of `g` and `y` regexes, and can add flags (for example make a one-shot regex global).

## 2. 30-second interview pitch

> Copy a regular expression into a new object with the same `source` and the union of both flag sets in canonical order, so the clone starts with `lastIndex` 0 and shares nothing with the original. Invalid flags throw.

## 3. Runtime mechanics

- A `g` or `y` regex is stateful: `test` and `exec` read and write `lastIndex`, so one shared instance gives alternating true and false results.
- `re.flags` plus the extra flags go into a `Set` to remove duplicates, then are emitted in the canonical order `dgimsuvy`.
- `new RegExp(re.source, flags)` rebuilds the expression; the engine validates combinations such as `u` with `v`.
- The original is never touched.

## 4. TypeScript choices

- Plain types: `RegExp` in, `RegExp` out, `extraFlags` as a string with a default.
- The `CANONICAL` string doubles as the allow-list for flags.

## 5. Complexity

- Time: O(source length) to recompile. Space: O(1).

## 6. Pitfalls

- `new RegExp(re)` copies flags but keeps no extra flags and still compiles again.
- Sharing a global regex between calls (or between `String.replace` calls) causes surprising results.
- Lookbehind or named groups are part of `source`, so they are preserved.

## 7. Follow-up questions

- What do `lastIndex`, `y` and `d` do?
- When do you prefer `matchAll` over a stateful loop with `exec`?
- Why is the flag order irrelevant to the engine but useful for equality checks?
