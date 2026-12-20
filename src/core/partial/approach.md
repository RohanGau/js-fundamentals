# partial application

This note maps to [`partial.ts`](./partial.ts). Tests: [`partial.test.ts`](./partial.test.ts). Runnable cases: [`partial.demo.ts`](./partial.demo.ts).

## 1. What it is

`partial(fn, a, b)(c)` equals `fn(a, b, c)`.

## 2. 30-second interview pitch

> partial pre-fills the leading arguments of a function and returns a function that takes the rest. Unlike `curry`, it does not track arity: one call supplies everything that is left. `fn.bind(thisArg, ...args)` does the same natively, and also fixes `this`.

## 3. Runtime mechanics

- The preset arguments are captured in a closure; each call builds `[...preset, ...rest]` and calls `fn.apply(this, ...)`.
- `this` of the returned function is forwarded, so it also works as a method. `bind` would fix `this` permanently instead.
- Calling the result twice does not share state: `preset` is never mutated.

## 4. TypeScript choices

- `Pre extends unknown[]` is the bound prefix and `Rest extends unknown[]` the remaining parameters. `fn: (...args: [...Pre, ...Rest]) => R` splits the parameter tuple with a variadic tuple type, so TypeScript infers exactly what is left.
- The return type `(...rest: Rest) => R` shows only the unfilled parameters, so a wrong call is a compile error.

## 5. Complexity

- Time: O(p + r) per call for p preset and r remaining arguments. Space: O(p).

## 6. Pitfalls

- Confusing partial with curry (one step versus many).
- Partial application fixes the leading arguments only; to fix a later one use a wrapper or a placeholder.
- Inference may need explicit generics when the function is overloaded.

## 7. Follow-up questions

- How is this different from `bind`? From `curry`?
- Add placeholders (`_`).
- Where do you use it? (Event handlers with an id, logger with a prefix.)
