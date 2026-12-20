# deepFreeze

This note maps to [`deepFreeze.ts`](./deepFreeze.ts). Tests: [`deepFreeze.test.ts`](./deepFreeze.test.ts). Runnable cases: [`deepFreeze.demo.ts`](./deepFreeze.demo.ts).

## 1. What it is

Make an object and everything reachable from it immutable.

## 2. 30-second interview pitch

> `Object.freeze` is shallow. I walk every own property with `Reflect.ownKeys`, freeze the objects and functions I find, track visited objects in a `WeakSet` so cycles end, then freeze the parent. It returns the same reference, typed as `DeepReadonly<T>`.

## 3. Runtime mechanics

- `Reflect.ownKeys` returns string keys, symbols and non-enumerable properties; `Object.keys` would miss the last two.
- Only data properties are followed (`'value' in desc`). Calling a getter during a freeze can run side effects.
- Children are frozen before the parent, and the `seen` set is filled before recursing, so a cycle returns at the second visit.
- In strict mode, writing to a frozen object throws `TypeError`; in sloppy mode it fails silently.

## 4. TypeScript choices

- `DeepReadonly<T>` is a recursive mapped type: functions stay as they are, objects get `readonly` on each key, primitives are untouched.
- The `seen` parameter has a default `new WeakSet()` so callers pass one argument; `WeakSet` does not keep objects alive.
- The return is cast because the compiler cannot prove the mapped type from `Object.freeze`.

## 5. Complexity

- Time: O(n) in reachable properties. Space: O(n) for `seen` plus O(depth) recursion.

## 6. Pitfalls

- `Map` and `Set` contents stay mutable: freezing the object does not freeze their internal entries.
- Frozen typed arrays with elements throw in `Object.freeze`.
- `null` is `typeof 'object'`; it needs its own check (original bug).
- The runtime freeze costs time; use it in development or at boundaries, not in hot paths.

## 7. Follow-up questions

- Freeze versus `as const` versus `readonly`: which is compile time and which is runtime?
- Why do Immer and Redux Toolkit freeze in development only?
- How would you handle `Map` and `Set`?
