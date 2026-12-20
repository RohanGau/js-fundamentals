# Array.prototype.filter polyfill (`myFilter`)

Code: [`arrayFilter.ts`](./arrayFilter.ts). Tests: [`arrayFilter.test.ts`](./arrayFilter.test.ts). Demo: [`arrayFilter.demo.ts`](./arrayFilter.demo.ts).

## 1. What it is

`filter` returns a new array with the elements for which `callbackFn(value, index, array)` is truthy. Order is kept; the source is untouched. Output length is between 0 and the input length.

## 2. 30-second interview pitch

> "Validate the callback, box `this` with `Object()`, read `length >>> 0`, loop `0..len-1`. Skip holes with `i in O`. Call the callback with `.call(thisArg, value, i, O)` and `push` the element only when the result is truthy. The result is a dense array, because filter drops holes. O(n) time, O(k) extra space for k kept items."

## 3. Spec behaviour matched

| Behaviour       | Implementation                                                                 |
| --------------- | ------------------------------------------------------------------------------ |
| Bad callback    | `TypeError('callbackFn is not a function')`                                    |
| Holes           | Skipped via `i in O`; callback never runs for them                             |
| `thisArg`       | `callbackFn.call(thisArg, ...)`                                                |
| Truthiness      | `if (callbackFn(...))`, so `0`, `''`, `null` drop the item; no `=== true` test |
| Pushed value    | `O[i]` re-read, not the callback result (filter keeps the original element)    |
| Length snapshot | Read once; items appended during iteration are not visited                     |
| Result          | Always a new dense array; `[]` when nothing matches                            |

## 4. TypeScript choices

- Single generic `T`; the predicate returns `boolean`. Native typings also allow a type-guard overload (`value is S`) that narrows the result; this polyfill omits it for clarity (mention as an extension).
- `ArrayLike<T>` input, `this: T[]` in the prototype wrapper, global `Array<T>` interface augmentation for `myFilter`.
- Predicate typed as returning `boolean`, but at runtime any truthy value works (native `unknown` return is looser).

## 5. Complexity

Time O(n). Space O(k) for the result. No sorting or copying of the source.

## 6. Pitfalls

- Pushing the callback return instead of the element (that is `map`).
- `if (O[i])` instead of calling the predicate, or testing `=== true`.
- Not skipping holes: `[1, , 3]` would call the predicate with `undefined`.
- Mutating the source while filtering (a `splice` approach) is both slower (O(n^2)) and changes the input.
- `arr.filter(Boolean)` removes `0`, `''`, `NaN`; it is not "remove nulls".

## 7. Follow-up questions

1. Add the type-guard overload so `filter(isString)` yields `string[]`.
2. Implement filter with `reduce`. Same result, but express why a loop is clearer.
3. How would you do it in place? Two-pointer write index, then set `length`; changes the contract (mutates).
4. What does filter do on a sparse array? Output is dense, holes vanish.
5. How does `thisArg` interact with arrow functions? It is ignored.
