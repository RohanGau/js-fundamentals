# Generators and iterables

This note maps to [`generatorExamples.ts`](./generatorExamples.ts). Tests: [`generatorExamples.test.ts`](./generatorExamples.test.ts). Runnable cases: [`generatorExamples.demo.ts`](./generatorExamples.demo.ts).

## 1. What it is

Five small examples: a finite generator, an infinite id maker, delegation with `yield*`, `yield` plus `return`, and a custom iterable.

## 2. 30-second interview pitch

> A generator function (`function*`) returns an iterator that pauses at each `yield` and resumes on `next()`. It is lazy, so an infinite sequence is fine. `yield*` delegates to another iterable, `return` ends it with a final value that `for...of` ignores, and any object with a `[Symbol.iterator]` method is an iterable.

## 3. Runtime mechanics

- Calling `generator(1)` runs no body code. The first `next()` runs to the first `yield` and returns `{ value, done: false }`.
- Local state (`index` in `idMaker`) lives in the suspended frame between calls.
- `for...of` and spread call `[Symbol.iterator]()` and stop at `done: true`. The `return` value is only visible through manual `next()`.
- `yield*` forwards values from the inner iterable and evaluates to that iterable's return value.
- Generators also support `next(value)` to send data in, `return()` and `throw()`; async generators (`async function*`) pair with `for await`.

## 4. TypeScript choices

- `yield 'Y' as const` and `return 'R' as const` keep literal types so the inferred type is `Generator<'Y', 'R', unknown>`.
- Return types are inferred as `Generator<TYield, TReturn, TNext>`; annotate only when you need to widen.
- The `customIterable` object literal with `*[Symbol.iterator]()` satisfies `Iterable<'a' | 'b' | 'c'>`.

## 5. Complexity

- Time: O(1) per `next()`. Space: O(1) for the suspended frame; the infinite `idMaker` uses constant memory.

## 6. Pitfalls

- Looping over an infinite generator without a `break` never ends; spread (`[...idMaker()]`) hangs.
- A generator is single-use: once done it stays done.
- `return` in `for...of` hides the final value.
- Early `break` calls the iterator's `return()`, which runs `finally` blocks inside the generator.

## 7. Follow-up questions

- Implement `take(n)`, `map` and `filter` over iterables lazily.
- How do generators relate to async flow (redux-saga, `co`) and `async/await`?
- Iterator protocol versus iterable protocol: what is the difference?
