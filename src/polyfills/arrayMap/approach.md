# Array.prototype.map polyfill (`myMap`)

Code: [`arrayMap.ts`](./arrayMap.ts). Tests: [`arrayMap.test.ts`](./arrayMap.test.ts). Demo: [`arrayMap.demo.ts`](./arrayMap.demo.ts).

## 1. What it is

`map` builds a new array of the same length where slot `k` holds `callbackFn(O[k], k, O)`. The original is never changed. `myMap(array, fn, thisArg)` is the free-function form; importing the module also installs `Array.prototype.myMap` (guarded by `if (!Array.prototype.myMap)`).

## 2. 30-second interview pitch

> "I follow the spec steps. Validate the callback, coerce `this` with `Object()`, read `length` as an unsigned 32-bit int with `>>> 0`, allocate `new Array(len)`, then loop. For each index I check `k in O`, so holes are skipped and stay holes in the result. I call the callback with `callbackFn.call(thisArg, value, k, O)` so `thisArg` binds and the three arguments match native. O(n) time, O(n) space."

## 3. Spec behaviour matched

| Behaviour                 | How the code does it                                                                          |
| ------------------------- | --------------------------------------------------------------------------------------------- |
| Callback not callable     | Throws `TypeError` before any work                                                            |
| `this` / array-likes      | `Object(array)` boxes primitives, so strings and `{length: 2, 0: 'a'}` work                   |
| Length                    | `O.length >>> 0` (ToUint32). `undefined` or negative lengths become 0 or a large unsigned int |
| Holes                     | `k in O` check; the hole stays a hole in the result (`new Array(len)` is sparse)              |
| `thisArg`                 | `callbackFn.call(thisArg, ...)`. Arrow functions ignore it, as native does                    |
| Return value              | New array, same length, never the input                                                       |
| Mutation during iteration | Length is read once. Appended items are not visited; deleted items are skipped by `in`        |
| Callback args             | `(value, index, array)`                                                                       |

## 4. TypeScript choices

- Generics `<T, U>`: `T` is the element type, `U` what the callback returns, so `myMap([1,2], n => String(n))` infers `string[]`.
- Input is `ArrayLike<T>` so the helper accepts array-likes; the prototype wrapper types `this: T[]`.
- `declare global { interface Array<T> { myMap... } }` augments the built-in type so `[1].myMap(...)` type-checks.
- `thisArg?: any` mirrors `lib.es5.d.ts` (native uses `any` too).

## 5. Complexity

Time O(n) callback calls (holes cost O(1) each for the `in` check). Space O(n) for the result. Reading `length` once keeps it linear even if the callback pushes.

## 6. Pitfalls

- `new Array(len)` then assigning is faster and preserves holes; `[]` with `push` would compact holes and shift indexes.
- `if (O[k] !== undefined)` is wrong: an explicit `undefined` element must still be mapped. Use `in`.
- `arr.map(parseInt)` returns `[1, NaN, NaN]` because `map` passes the index as the radix. A polyfill must pass the index too.
- Forgetting `thisArg` or using `callbackFn(...)` directly loses the binding.
- Patching `Array.prototype` is a global side effect; real polyfills guard with a feature check (done here).

## 7. Follow-up questions

1. What does `[1, , 3].map(x => x * 2)` return? `[2, <empty>, 6]`. Length 3, hole kept.
2. How does `Array.from(arr, fn)` differ? It visits holes (as `undefined`) and always returns a dense array.
3. Why `>>> 0` and not `Math.floor`? It matches ToUint32 exactly, including wrap-around for negatives and NaN to 0.
4. What would you add for full spec compliance? `ArraySpeciesCreate` (subclasses of `Array` return their own type), which `new Array(len)` skips.
5. Write `myForEach` / `myFilter` from this. Same loop, no result slot, or conditional `push`.
