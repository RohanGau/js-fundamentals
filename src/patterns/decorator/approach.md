# Decorator Pattern

Code: [`decorator.ts`](./decorator.ts), tests: [`decorator.test.ts`](./decorator.test.ts).

## 1. What it is

Add behaviour (logging, analytics, timing) around an existing function or method without editing it and without subclass explosion. A decorator takes a thing and returns a same-shaped thing that does extra work before or after delegating.

Helpers here: `withBefore(fn, before)`, `withLogging(fn, sink, name)`, and `decorateMethod(target, method, wrap)` which wraps an object's method on a clone.

## 2. 30-second interview pitch

> "A decorator is a higher-order function: same signature in, same signature out. I forward `this`, the arguments and the return value, so callers cannot tell the difference. For objects I never mutate the original; I clone it with the same prototype and define the wrapped method on the clone, so decorators stack predictably and the original stays usable. React HOCs are the same idea applied to components."

## 3. Runtime mechanics

- `function decorated(this: unknown, ...args)` is a regular function (not an arrow) so it receives the caller's `this`, then `fn.apply(this, args)` passes it on.
- `decorateMethod` copies via `Object.create(Object.getPrototypeOf(t), Object.getOwnPropertyDescriptors(t))`, preserving getters, non-enumerables and the prototype chain.
- The original method is `bind`-ed to the clone so internal `this.x` calls see the clone (and thus other decorated methods).
- Stacking: `wrap(wrap(fn))` runs outer-before, inner-before, original, then unwinds. Order matters.

## 4. TypeScript typing choices

- `F extends AnyFn` plus `Parameters<F>` keeps the decorated function's exact signature; the final `as F` is needed because the wrapper's inferred type is looser than `F`.
- `decorateMethod<T, K extends keyof T>` ties the method key to the target and the wrapper to that method's type.
- `this: unknown` documents (and satisfies `noImplicitThis`) that the wrapper is `this`-agnostic.
- `AnyFn` uses `any[]` deliberately: a type-safe forwarding wrapper needs it.
- TC39/TS `@decorator` syntax is a separate feature; this file shows the underlying wrapping idea without it.

## 5. Complexity

O(1) extra per call plus the cost of the added behaviour. `decorateMethod` is O(own properties) once.

## 6. Pitfalls

- Arrow-function wrappers lose the caller's `this`.
- Mutating the instance (`button.click = ...`): order-dependent when stacking, and shared references see the change (the original bug).
- Losing metadata: wrapped functions have a different `name` and `length`; copy them if frameworks read them.
- `JSON.stringify` of args in logs: throws on circular data, drops `undefined`.
- Async functions: a sync "after" hook runs before the promise settles; await the result for post-processing.

## 7. Follow-up questions

- Write `withTiming`, `memoize`, `debounce`, `retry` as decorators.
- Handle async functions and preserve the Promise return type.
- Decorator vs Proxy vs subclassing vs middleware (Express/Redux compose)?
- Implement `compose(...decorators)`.
- How do legacy and standard TS decorators differ (`experimentalDecorators`)?
