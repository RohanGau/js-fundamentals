# curry

This note maps to [`curry.ts`](./curry.ts). Tests: [`curry.test.ts`](./curry.test.ts). Runnable cases: [`curry.demo.ts`](./curry.demo.ts).

## 1. What it is

Currying turns `f(a, b, c)` into `f(a)(b)(c)`, and this version also allows mixed forms like `f(a, b)(c)`.

## 2. 30-second interview pitch

> curry collects arguments across calls until it has as many as the original function declares (`func.length`), then calls it. Until then it returns another function that remembers what it has seen. I forward `this` with `apply` so method calls survive.

## 3. Runtime mechanics

- `func.length` is the number of declared parameters before the first default or rest parameter. That is the arity check.
- Each partial call returns a closure holding the arguments so far; `curried.apply(this, [...args, ...rest])` re-enters the same check.
- Arguments are accumulated in new arrays, so earlier partial applications are never mutated and can be reused.

## 4. TypeScript choices

- `T extends (...args: any[]) => any` accepts any function. The return type is `any` because typing curried overloads for arbitrary arity needs heavy conditional types.
- `this: unknown` plus `func.apply(this, args as Parameters<T>)` keeps the call type-safe at the boundary.

## 5. Complexity

- Time: O(n) per call chain for n arguments (array spread each step, so O(n^2) worst case across n single-argument calls). Space: O(n) for the retained arguments.

## 6. Pitfalls

- Functions with default or rest parameters have a smaller `length`, so they run earlier than you expect.
- Calling with zero arguments does not advance; it returns a new function.
- More arguments than the arity are passed through (`>=`), which differs from strict currying.
- The returned type is `any`, so TypeScript will not catch a wrong call.

## 7. Follow-up questions

- Curry versus partial application: what is the difference? (See `partial`.)
- How would you support placeholders like lodash `_`?
- How would you type it? (Recursive tuple types: `Curried<[A, ...Rest], R>`.)
