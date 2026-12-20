# deepEqual

This note maps to [`deepEqual.ts`](./deepEqual.ts). Tests: [`deepEqual.test.ts`](./deepEqual.test.ts). Runnable cases: [`deepEqual.demo.ts`](./deepEqual.demo.ts).

## 1. What it is

Structural equality: two values are equal when their shape and contents are equal, not when they are the same reference.

## 2. 30-second interview pitch

> Return true on `===`. Different `typeof` means false. Arrays compare length then each element in order. Objects compare key counts then each value by recursion. It is correct for JSON-like data and I can name where it stops being correct: `null`, `NaN`, `Date`, `Map`, `Set`, cycles and key presence.

## 3. Runtime mechanics

- Fast path: `valueA === valueB` handles primitives and identical references. `-0 === 0` is true; `NaN === NaN` is false.
- `typeof` comparison rejects a number against a string, but `typeof null === 'object'`, so `null` versus an object reaches `Object.keys(null)` and throws.
- Arrays are objects, so the array branch must come first and `Array.isArray(a) !== Array.isArray(b)` must return false.
- Objects are unordered maps: compare key counts, then each key of A against the same key of B. The recursion is correct because equal parts imply equal wholes.
- The `console.log` inside the function is debugging output left from practice; remove it before using this anywhere.

## 4. TypeScript choices

- Parameters are `unknown`, not `any`, so every access needs a cast or a guard. The casts to `Record<string, any>` mark the places a type guard would be better.
- Returning `boolean` from a recursive arrow function needs an explicit annotation so inference does not become circular.

## 5. Complexity

- Time: O(n) in the total size of the smaller structure. Space: O(depth) call stack.

## 6. Pitfalls

- `null` input throws (see above); guard before `Object.keys`.
- `{ a: undefined }` equals `{ b: undefined }` because B's missing key reads as `undefined`. Check `Object.hasOwn(b, key)`.
- `NaN` is never equal to itself. Use `Object.is` if you want `NaN` equal and `-0` different from `0`.
- `Date`, `RegExp`, `Map`, `Set` and class instances have no own enumerable keys, so two different dates compare equal.
- Cycles recurse until the stack overflows. Track visited pairs in a `WeakMap`.

## 7. Follow-up questions

- What would you change for React `memo` or Redux selectors? (Usually shallow equality is enough.)
- How do you compare `Map` and `Set`? How do you handle symbol keys?
- Why is comparing `JSON.stringify` outputs wrong? (Key order, `undefined`, `NaN`, dates.)
