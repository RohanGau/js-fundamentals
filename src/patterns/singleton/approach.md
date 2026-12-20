# Singleton

Code: [`singleton.ts`](./singleton.ts), tests: [`singleton.test.ts`](./singleton.test.ts), compare the shapes in [`visualizer.html`](./visualizer.html).

## 1. What it is

Guarantee exactly one shared instance per process (or per module graph). Three idiomatic JS shapes:

1. Class with a `private constructor` and static `getInstance()` (`Config`).
2. Closure that lazily creates and caches (`singleton(create)`).
3. The ES module itself: a module is evaluated once, so `export const x = ...` is already a singleton.

## 2. 30-second interview pitch

> "In JavaScript the cheapest singleton is a module-level export, because the module is evaluated once and cached. When I need laziness I use a closure with a `created` flag; when the interviewer wants the classic shape I use a private constructor and a static `getInstance()`. I expose `reset()` only as a test seam, because global state hurts test isolation, and I would normally prefer dependency injection."

## 3. Runtime mechanics

- `static instance` lives on the class constructor, a single slot for the process.
- `??=` creates only if `undefined`, so the first call constructs and later calls reuse.
- Closure version uses a separate `created` boolean, not `instance === undefined`, so a factory that legitimately returns `undefined`, `null` or `0` still runs once.
- JS is single threaded, so there is no double-checked locking problem. Separate realms (iframes, workers, two bundled copies of a package) each get their own instance.

## 4. TypeScript typing choices

- `private constructor` makes `new Config()` a compile-time error. It is erased at runtime, so JS callers (or `as any`) can still call it; use `#private` or module scoping when real enforcement matters.
- `singleton<T>(create: () => T): () => T` is generic over the product.
- `get<T = unknown>(key)` returns `T | undefined`; the cast is the caller's claim, not checked.
- Returning `this` from `set` allows chaining.

## 5. Complexity

O(1) time per `getInstance()`, O(1) space for the slot.

## 6. Pitfalls

- Original bug: `class Singleton` and `const Singleton` in the same scope is a SyntaxError.
- A constructor that returns a cached object (`new` lies about creating a new thing) hides the pattern from callers and from TypeScript.
- Hidden global state: tests leak into each other; add `reset()` or inject the dependency.
- Duplicate package copies (different versions in `node_modules`) produce two "singletons".
- Hot module reload re-evaluates the module and creates a new instance.

## 7. Follow-up questions

- Why is a module export often enough? What breaks it (multiple bundles)?
- Singleton vs dependency injection vs a React context provider?
- Lazy vs eager initialization; async initialization (cache the promise, not the value).
- `Symbol.for` / `globalThis` registry to survive duplicate module copies?
- How do you test code that depends on a singleton?
