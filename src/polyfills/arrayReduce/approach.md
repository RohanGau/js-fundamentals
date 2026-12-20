# Array.prototype.reduce polyfill (`myReduce`)

Code: [`arrayReduce.ts`](./arrayReduce.ts). Tests: [`arrayReduce.test.ts`](./arrayReduce.test.ts). Demo: [`arrayReduce.demo.ts`](./arrayReduce.demo.ts). Step through it in [`visualizer.html`](./visualizer.html).

## 1. What it is

`reduce` folds an array into one value. The callback gets `(accumulator, currentValue, index, array)` and returns the next accumulator. Everything else (map, filter, groupBy, flatten, pipe) can be expressed with it.

## 2. 30-second interview pitch

> "The only subtle part is the seed. If an `initialValue` was passed, I start at index 0 with it. If not, I scan forward for the first element that exists (`k in O`), use it as the accumulator and start after it. If there is no such element I throw a `TypeError`. Then I loop, skipping holes. I decide 'was initialValue passed' with `arguments.length`, not `=== undefined`, because `undefined` is a legal seed."

## 3. Spec behaviour matched

| Behaviour                   | Implementation                                                                                  |
| --------------------------- | ----------------------------------------------------------------------------------------------- |
| Callback not callable       | `TypeError` first                                                                               |
| Seed provided               | `arguments.length >= 3`; `reduce(fn, undefined)` keeps `undefined` seed                         |
| No seed                     | First present element (skipping holes) becomes the accumulator                                  |
| Empty or all-holes, no seed | `TypeError('Reduce of empty array with no initial value')`                                      |
| Empty with seed             | Returns the seed, callback never called                                                         |
| Holes                       | Skipped with `k in O`                                                                           |
| `thisArg`                   | None. `reduce` has no `thisArg` parameter (callback `this` is undefined)                        |
| Args                        | `(acc, value, k, O)`; no seed means first callback call has `k = 1` (or the next present index) |

## 4. TypeScript choices

- Two generics `<T, U>`: element and accumulator type can differ (`reduce<number, Record<string, number>>`).
- Native has three overloads (no seed returns `T`; seed `T`; seed `U`). One signature with optional `initialValue?: U` is simpler but loses the "no seed implies `U = T`" guarantee, which is why `accumulator` needs `as unknown as U` and `!` assertions. Say this out loud.
- `arguments` is used, so the function must stay a `function`, not an arrow.

## 5. Complexity

Time O(n). Space O(1) beyond what the callback allocates (a callback that spreads into a new object each step makes it O(n^2)).

## 6. Pitfalls

- `initialValue === undefined` as the "not provided" test is wrong.
- Calling reduce on an empty array without a seed throws; this is the most common production crash.
- Forgetting the seed when the accumulator type differs from the element type (`[].reduce((a, x) => ..., {})`).
- Not returning the accumulator from the callback (returns `undefined` next round).
- Spread in the accumulator (`{...acc, [k]: v}`) turns an O(n) fold into O(n^2).

## 7. Follow-up questions

1. Write `reduceRight` (iterate from `len - 1` down; seed scan from the end).
2. Implement `map` and `filter` with `reduce`.
3. What does `[].reduce(fn)` do? Throws `TypeError`.
4. Implement `pipe` / `compose` with reduce.
5. Why not `initialValue === undefined`? `[1,2].reduce(fn, undefined)` must seed with `undefined`.
6. Async reduce: how do you run promises in sequence? Chain `acc.then(...)` or `await` inside the callback.

## 8. Known deviation to be aware of

The prototype wrapper `Array.prototype.myReduce` always forwards three arguments (`myReduce(this, callbackFn, initialValue as U)`), so `arguments.length` is always 3. `[1, 2, 3].myReduce(fn)` therefore seeds with `undefined` instead of the first element. The free function `myReduce(arr, fn)` is correct. The tests only cover the prototype form with a seed. Fix idea (not applied): branch on `arguments.length` in the wrapper and call `myReduce(this, callbackFn)` or `myReduce(this, callbackFn, initialValue)`.
