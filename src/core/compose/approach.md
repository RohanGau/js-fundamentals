# compose and pipe

This note maps to [`compose.ts`](./compose.ts). Tests: [`compose.test.ts`](./compose.test.ts). Runnable cases: [`compose.demo.ts`](./compose.demo.ts). Step through it in [`visualizer.html`](./visualizer.html).

## 1. What it is

Function composition: combine small unary functions into one. `pipe(f, g, h)(x)` is `h(g(f(x)))`. `compose(f, g, h)(x)` is `f(g(h(x)))`.

## 2. 30-second interview pitch

> pipe(f, g, h) builds a function that feeds its arguments to f, then passes each result to the next function. compose is the same chain read right to left, so I implement it as pipe on the reversed list. Only the first function may take several arguments. With no functions I return the first argument unchanged.

## 3. Runtime mechanics

- `pipe` keeps the functions in a closure and returns `piped`. The first function runs with `this` and all arguments (`apply`); `reduce` folds the rest over its result.
- The first step is separated from the fold on purpose. The original used `if (!result)` to detect the first step, which broke when an intermediate value was falsy (`0`, `''`, `false`).
- `compose` copies with `slice()` then `reverse()`, so the caller's array is never mutated.
- No async handling: a function that returns a promise passes the promise to the next function. Use an async pipe if you need awaiting.

## 4. TypeScript choices

- Overloads give the tuple-aware signature `pipe(first: (...args: A) => unknown, ...rest: Fn[]): (...args: A) => R` and a zero-argument identity overload.
- `Fn = (arg: any) => any` is the one deliberate `any`. Chaining types needs a variadic mapped type that TypeScript cannot express simply for arbitrary length, so the return type `R` is supplied by the caller.
- `this: unknown` on the returned function keeps method-style calls working without weakening types.

## 5. Complexity

- Time: O(n) per call for n functions plus the cost of each function. Space: O(n) for the closure (one extra array for `compose`).

## 6. Pitfalls

- Reading order: `pipe` is left to right, `compose` is right to left. Mixing them up is the classic bug.
- Falsy intermediate results (covered by a test).
- Passing a function with more than one parameter anywhere except first: only the first value is forwarded.
- Order only matters when the functions do not commute; `add1` then `double` differs from `double` then `add1`.

## 7. Follow-up questions

- How would you type the result precisely for a fixed chain? (Overloads per arity, or a recursive conditional type.)
- How would you support async steps? (`reduce` over promises, or `await` each step in a loop.)
- How does this relate to middleware chains (Express, Redux `applyMiddleware`)?
- What is the difference from `curry` and `partial`?
