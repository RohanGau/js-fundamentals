# `flatten` (arbitrary-depth array flatten)

Code: [`flatten.ts`](./flatten.ts). Tests: [`flatten.test.ts`](./flatten.test.ts). Demo: [`flatten.demo.ts`](./flatten.demo.ts).

## 1. What it is

Turn `[1, [2, [3, [4]]]]` into `[1, 2, 3, 4]` without mutating the input. Native equivalent: `arr.flat(Infinity)`.

## 2. 30-second interview pitch

> "Recursion is the obvious answer: reduce, and for each array item spread the recursive result. But deep nesting can overflow the call stack, so my main version is iterative. I copy the input onto a stack, pop an item, and if it is an array I push its children back, otherwise I append it to the result. Items come out reversed, so I reverse once at the end. O(n) time over all elements, O(n) space, and no recursion limit."

## 3. Approaches

| Approach                                   | Time           | Notes                                                       |
| ------------------------------------------ | -------------- | ----------------------------------------------------------- |
| Recursive reduce (`flattenV2`, class)      | O(n) + spreads | Simple; `push(...big)` can hit argument limits; stack depth |
| Explicit stack + final reverse (`flatten`) | O(n)           | Implemented; safe on depth                                  |
| `arr.flat(Infinity)`                       | O(n)           | Native; also skips holes                                    |
| `toString().split(',')`                    | O(n)           | Hack: turns everything into strings, breaks on objects      |
| Generator with `yield*`                    | O(n)           | Lazy; good follow-up                                        |

## 4. Walkthrough of the stack version

Input `[1, [2, 3]]`: stack `[1, [2,3]]`. Pop `[2,3]` is an array, push `2, 3`; stack `[1,2,3]`. Pop 3, 2, 1 into result `[3,2,1]`. Reverse gives `[1,2,3]`. Pushing children in original order and popping from the end visits right to left, which is why the single `reverse` is needed.

## 5. TypeScript choices

- `NestedArray<T> = Array<T | NestedArray<T>>` is the recursive type for the class and `flattenV2`.
- The exported `flatten<T>(input: any[]): T[]` takes `any[]` and relies on the caller's `T`; a stricter `flatten<T>(input: NestedArray<T>): T[]` would infer `T` automatically. Worth mentioning.
- No `depth` parameter, unlike native `flat(depth = 1)`.

## 6. Complexity

Time O(n) where n counts all leaf values plus array nodes. Space O(n) for stack plus result. The recursive spread version is up to O(n * depth) in the worst case because each level copies its child result.

## 7. Pitfalls

- Spreading a very large array (`push(...value)`) can throw `RangeError` (argument limit around 100k+).
- `Array.isArray` is the correct check; `instanceof Array` fails across realms, `typeof` returns `'object'`.
- Forgetting to reverse the final result.
- Holes: `flat` removes them; the stack version spreads them as `undefined`.
- Cyclic arrays loop forever; track a `Set` of visited arrays if needed.

## 8. Follow-up questions

1. Add a `depth` argument (store `[value, depth]` pairs on the stack).
2. Return a lazy iterator using a generator.
3. Flatten objects (`{a: {b: 1}}` to `{'a.b': 1}`).
4. How do you detect cycles?
5. Why is the stack version safe on 100k nesting levels?

## 9. Notes for the author (deviations, not fixed)

- `flatten.ts` runs `console.log` calls at module top level, which breaks the "no top-level side effects" guardrail and logs on every import; they belong in `flatten.demo.ts`.
- Spec/native deviations: no `depth` parameter, and holes become `undefined` instead of being skipped.
