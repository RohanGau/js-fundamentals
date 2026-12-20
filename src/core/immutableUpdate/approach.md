# immutableUpdate (immutability-helper style)

This note maps to [`immutableUpdate.ts`](./immutableUpdate.ts). Tests: [`immutableUpdate.test.ts`](./immutableUpdate.test.ts). Runnable cases: [`immutableUpdate.demo.ts`](./immutableUpdate.demo.ts).

## 1. What it is

The idea behind `immutability-helper`, Redux reducers and React state updates: change a nested value without mutating anything.

## 2. 30-second interview pitch

> `update(data, command)` returns a new structure and never changes `data`. Commands are `$set`, `$push`, `$merge`, `$apply` or a nested map from key to command. I copy only the path to the change (structural sharing), so untouched branches keep their reference and `===` checks stay cheap.

## 3. Runtime mechanics

- A command is recognised with `hasOwnProperty`, so inherited keys and arrays do not accidentally match.
- For a nested command, the node is shallow-copied (`[...data]` or `{ ...data }`) and each named key is replaced by the recursive result.
- Untouched siblings are not copied, so `next.other === data.other`. Changed nodes get new references, which is what React `memo` and selectors compare.
- Bad targets throw early with a clear message (for example `$push` on a non-array).

## 4. TypeScript choices

- `Command` is a recursive union type: each leaf shape plus `{ [key: string]: Command }`.
- `isObject` is a type guard returning `v is Record<string, unknown>`.
- The return type is `any` because the result type depends on the command shape. Libraries use heavy conditional types; `any` keeps this version small.

## 5. Complexity

- Time: O(depth + size of copied containers), so a path update copies each container on the path once. Space: the same, plus shared untouched branches.

## 6. Pitfalls

- Shallow copies of large arrays on every update cost O(n); that is why Immer uses proxies.
- A command key literally named `$set` cannot be used as a data key.
- A nested update on a missing node throws instead of creating it.
- Returning the same reference when nothing changed is not done here; `$set` always returns a new value.

## 7. Follow-up questions

- Compare with `structuredClone`, spread chains and Immer.
- How do you add `$unset`, `$splice` or path strings?
- How would you avoid a new reference when the value did not change?
