# deepClone (and deepCloneMedium)

This note maps to [`deepClone.ts`](./deepClone.ts). Tests: [`deepClone.test.ts`](./deepClone.test.ts). Runnable cases: [`deepClone.demo.ts`](./deepClone.demo.ts).

## 1. What it is

A copy where no object or array is shared with the original, at any depth. Assignment and spread copy references; `structuredClone` is the built-in answer.

## 2. 30-second interview pitch

> The medium version recurses over arrays and plain objects and returns primitives as they are. The senior version adds a `WeakMap` cache registered before recursing, so cycles terminate and shared references are cloned once. It keeps the prototype with `Object.create(Object.getPrototypeOf(v))`, copies string and symbol keys with `Reflect.ownKeys`, preserves getters and setters through property descriptors, and clones `Date` and `RegExp`. Functions stay shared. `Map` and `Set` are not handled.

## 3. Runtime mechanics

- Check order: primitive or `null` first (`typeof null === 'object'`), then the cache, then special types, then arrays, then objects.
- The cache is set BEFORE recursing into children for objects, so a child that points back to the parent finds the in-progress clone.
- For arrays the clone is built with `map`, then cached. A cycle that passes through an array therefore recurses without a cache hit; register an empty array first to fix it.
- Accessor properties are copied as descriptors, so the getter or setter is shared, not evaluated.
- `Date` and `RegExp` have internal slots that spread loses, so they are rebuilt with their constructors.

## 4. TypeScript choices

- `deepClone<T>(value: T): T` promises the same shape; the body uses `any` casts at the boundaries because the shape is dynamic.
- `WeakMap<object, any>` as a default parameter creates a fresh cache per top-level call. `WeakMap` over `Map` lets the originals be collected.
- The `typeof value === 'function'` line is unreachable (functions fail the earlier `typeof value !== 'object'` check and return as is), which is the intended result.

## 5. Complexity

- Time: O(n) for n nodes (each visited once because of the cache). Space: O(n) for the clone and the cache, plus O(depth) recursion. Very deep structures can overflow the stack.

## 6. Pitfalls

- `JSON.parse(JSON.stringify(x))` drops `undefined`, functions and symbols, turns `Date` into a string, throws on cycles, and loses prototypes.
- `Map`, `Set`, typed arrays, `ArrayBuffer` and DOM nodes are not handled here.
- Cycles through arrays (see above) and non-enumerable properties of arrays such as extra named keys.
- Prototype pollution: assigning a `__proto__` key on a plain object changes its prototype. Create the target with `Object.create` and use `defineProperty` for untrusted keys.
- Functions are shared by reference on purpose; closures cannot be cloned.

## 7. Follow-up questions

- When do you use `structuredClone` and what does it not support? (Functions, DOM nodes, class prototypes.)
- How would you add `Map` and `Set`? How would you avoid stack overflow? (Explicit stack.)
- When is structural sharing (see `immutableUpdate`) better than a deep copy?
