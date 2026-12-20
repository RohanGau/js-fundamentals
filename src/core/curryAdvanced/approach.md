# Advanced currying

This note maps to [`curryAdvanced.ts`](./curryAdvanced.ts). Tests: [`curryAdvanced.test.ts`](./curryAdvanced.test.ts). Runnable cases: [`curryAdvanced.demo.ts`](./curryAdvanced.demo.ts).

## 1. What it is

The variations interviewers ask after `curry`: placeholders, variadic currying, and the `sum(1)(2)(3)()` chain.

## 2. 30-second interview pitch

> Three follow-ups to plain `curry`. `curryWithPlaceholder` lets a `_` symbol skip an argument to fill later. `curryUntilEmpty` handles unknown arity by collecting until an empty call. `sumChain(1)(2)(3)()` is infinite currying that returns the total on an empty call. Each call builds new arrays, so every partial result is reusable.

## 3. Runtime mechanics

- Placeholder: `slots` holds collected values and `_` markers. Each call fills the markers from the new arguments in order, appends the extras, and runs `fn` only when the first `fn.length` slots have no marker left.
- `_` is a `Symbol`, so it cannot collide with a real argument value.
- `curryUntilEmpty` has no arity, so the empty call is the signal to run. `sumChain` is the same idea with an accumulated number.
- No state is shared between branches: `const add5 = curried(5)` can be used many times.

## 4. TypeScript choices

- `Placeholder = typeof _` types the marker. The return types are `any` because the result shape depends on how many arguments were supplied.
- `SumChain` has two call signatures: `()` returns `number`, `(...nums)` returns another `SumChain`. This is overload-style typing of a callable.
- `fn: (...args: any[]) => R` accepts any function; precise typing would need recursive conditional types.

## 5. Complexity

- Time: O(k) per call for k collected arguments (copying). Space: O(k).

## 6. Pitfalls

- Mutating the collected arguments with `shift()` breaks reuse (original bug).
- Ending the chain on a falsy value, so a legitimate `0` stops it (original bug).
- Functions with default or rest parameters have a smaller `length`.
- Relying on `valueOf` or `toString` tricks for `sum(1)(2)(3)` (without the empty call) is fragile.

## 7. Follow-up questions

- How would you make `sum(1)(2)(3)` coerce to a number with `valueOf`? What are the downsides?
- Type a fixed-arity curry with recursive conditional types.
- Curry versus partial application: when do you pick which?
