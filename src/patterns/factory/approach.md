# Factory Patterns

Code: [`factory.ts`](./factory.ts), tests: [`factory.test.ts`](./factory.test.ts).

## 1. What it is

Create objects without the caller naming the concrete class.

1. Simple factory: one function maps a type tag to a product (`createComponent`).
2. Factory method: subclasses decide which class to build (`ButtonFactory`, `DropdownFactory`), used by a template method (`renderOne`).
3. Abstract factory: one factory builds a family of related products (`getThemeFactory('dark').createButton(...)`).

## 2. 30-second interview pitch

> "Callers depend on the `Component` interface, never on `Button` or `Dropdown`. A simple factory is a registry keyed by tag, so adding a type is one entry and the compiler checks the tag union. Factory method pushes the choice into subclasses, and abstract factory keeps a whole family, such as a theme, consistent. An unknown tag throws; it never returns `undefined`."

## 3. Runtime mechanics

- The registry is a plain object of constructors-as-functions, replacing a `switch`.
- `Object.hasOwn(registry, type)` blocks inherited keys: without it, `createComponent('constructor' as any, ...)` or `'__proto__'` would resolve to something on `Object.prototype`.
- `renderOne` is a template method: the base class fixes the algorithm, the subclass supplies the product via `createComponent()`.
- Theme factories are chosen at runtime by key, giving swappable families.

## 4. TypeScript typing choices

- `ComponentConfig` maps tag to config shape; `createComponent<K extends keyof ComponentConfig>(type: K, config: ComponentConfig[K])` makes the config type depend on the tag (a correlated parameter, no overloads).
- The registry type `{ [K in keyof ComponentConfig]: (c: ComponentConfig[K]) => Component }` is a mapped type: forgetting a tag is a compile error.
- `abstract class` with an abstract method forces subclasses to implement the product creation.
- `ThemeFactory` is an interface so any object literal can satisfy it.

## 5. Complexity

O(1) lookup and construction (product constructor cost aside). Space O(number of registered types).

## 6. Pitfalls

- Plain `registry[type]` with user-supplied strings and prototype keys.
- `switch` growing forever: violates open/closed; use a registry.
- Returning `null`/`undefined` for unknown types pushes errors far from the cause.
- Over-engineering: a factory for one class is noise. Use `new`.
- Mixing factories with singletons accidentally sharing state between products.

## 7. Follow-up questions

- Simple factory vs factory method vs abstract factory: which one is the GoF "Factory Method"?
- Make the registry extensible at runtime (`register(tag, creator)`) while keeping types.
- How does this relate to dependency injection and React's `createElement`?
- Test strategy: how do you swap a factory in tests?
- Why is `Object.hasOwn` preferred to `in` or `hasOwnProperty.call` here?
