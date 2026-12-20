# `classNames` (clsx / classnames style helper)

Code: [`classNames.ts`](./classNames.ts). Tests: [`classNames.test.ts`](./classNames.test.ts). Demo: [`classNames.demo.ts`](./classNames.demo.ts).

## 1. What it is

A utility that joins conditional CSS class names into one string: `classNames('btn', { active: isOn }, ['x', cond && 'y'])`. It is a frequent frontend machine-coding question and a recursion-over-mixed-types exercise.

## 2. 30-second interview pitch

> "I walk the arguments with a recursive `push`. Falsy values (`null`, `undefined`, `false`) are ignored. Arrays recurse. Functions are called and the result recursed. Objects add each key whose value is truthy. Strings and numbers are trimmed and added. A `Set` keeps insertion order and removes duplicates, and I join with a space. It is O(total size), single pass."

## 3. Behaviour (and where it differs from the libraries)

| Input                        | This implementation                                       | `clsx` / `classnames`                    |
| ---------------------------- | --------------------------------------------------------- | ---------------------------------------- |
| `null`, `undefined`, `false` | Ignored                                                   | Ignored                                  |
| `true`                       | Ignored (falls through all branches)                      | Ignored                                  |
| String                       | Trimmed, added if non-empty                               | Added as is                              |
| Number                       | `String(n)` added, so `0` becomes `"0"`                   | `0` is dropped; other numbers added      |
| Array                        | Recursed, any depth                                       | Recursed                                 |
| Object                       | Truthy keys added; **falsy key deletes an earlier class** | Truthy keys added; falsy keys ignored    |
| Function                     | Called, result recursed                                   | Not supported (`classnames`)             |
| Duplicates                   | De-duplicated by `Set`                                    | Kept (`classnames` has a `dedupe` build) |

The "explicit off switch" and de-duplication are deliberate design decisions; say so rather than hiding them.

## 4. TypeScript choices

- Recursive union `ClassValue` including `ClassValue[]` and `() => ClassValue`; TS handles the recursive alias since 3.7.
- `ClassDictionary = Record<string, boolean | null | undefined | number | string>` so `{ a: 0, b: 'x' }` type-checks.
- Rest args `...values: ClassValue[]` keep call sites variadic.
- The inner `push` has return type `void` and mutates a closure `Set`, so there is no intermediate array garbage.

## 5. Complexity

Time O(N) where N is the total number of tokens, keys and array items visited. Space O(U) for unique classes plus recursion depth.

## 6. Pitfalls

- Treating `0` as a valid class (see table).
- `Set` order is insertion order, but deleting then re-adding moves the class to the end.
- Class strings with inner spaces (`'a b'`) are stored as one entry, so `'a b'` and `'a'` are not de-duplicated against each other.
- Object keys iterate integer-like keys first in ascending order (`{ b: 1, 2: 1 }` gives `2 b`).
- Recursion depth on a maliciously nested array; use an explicit stack if input is untrusted.
- A function that returns itself recurses forever.

## 7. Follow-up questions

1. Make it match `clsx` exactly (drop `0`, no dedupe, no delete).
2. Support nested objects or Tailwind conflict resolution (`tailwind-merge` idea).
3. How would you memoize for React renders? Usually not worth it; string joins are cheap.
4. Why a `Set` instead of an array plus `includes`? O(1) membership vs O(n).
5. How do you type-safely restrict to known class names? Template-literal unions or CSS-modules typings.
