# Module Pattern (IIFE + closure)

Code: [`modulePattern.ts`](./modulePattern.ts), tests: [`modulePattern.test.ts`](./modulePattern.test.ts).

## 1. What it is

Expose a small public API while keeping state private, using only a function scope. The returned object is the public surface; everything else lives in the closure. It was the standard privacy tool before ES modules and `#private` fields.

## 2. 30-second interview pitch

> "`createCounter` declares `let count` inside a function and returns methods that close over it. There is no property on any object that reaches `count`, so privacy is real, not conventional. Calling the function again gives an independent counter. Wrapping the call in an IIFE and exporting the result is the classic one-instance module, which doubles as a singleton."

## 3. Runtime mechanics

- Each call creates a new execution context and a new `count` binding. The returned arrow functions keep that scope alive (closure), so `count` survives after `createCounter` returns.
- Methods are per-instance closures, not shared prototype methods: private state costs memory per instance.
- `counterModule = (() => createCounter())()` evaluates once at import time; ES module caching makes it shared across importers.
- `++count` returns the new value, so methods return data instead of logging (testable).

## 4. TypeScript typing choices

- A `CounterModule` interface documents the public surface; the private `count` is not part of it, so it cannot be mistaken for API.
- Return types are inferred as `number`; the interface pins them.
- `initial = 0` default parameter infers `number`.
- Compare: a class with `private count` is only compile-time private; closure privacy is enforced at runtime too.

## 5. Complexity

O(1) per operation. Space O(1) state per module instance (plus closure overhead).

## 6. Pitfalls

- Original bug: assigning an undeclared global (`counter = ...`) throws in strict mode.
- Methods that `console.log` instead of returning cannot be tested.
- Closures hide state from debuggers and make it hard to serialize or clone.
- Per-instance method copies are wasteful for thousands of instances: use classes.
- Leaked closures can retain large scopes (memory leaks).

## 7. Follow-up questions

- How do closures differ from `#private` fields and TS `private`?
- Revealing module pattern vs this version.
- How do ES modules replace the IIFE pattern, and what is the same?
- Make the counter observable (notify subscribers on change).
- Explain closures in a loop (`var` vs `let`) with this as background.
