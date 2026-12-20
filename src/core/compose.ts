/**
 * COMPOSE / PIPE
 *
 * Problem: combine unary functions into one. `pipe(f, g, h)(x)` = `h(g(f(x)))` (left to right).
 * `compose(f, g, h)(x)` = `f(g(h(x)))` (right to left).
 *
 * Invariant: the first function to run may take any arguments; every later one receives the
 * previous return value. With zero functions the result is the identity (first argument).
 *
 * Original bugs fixed: `composition.js` used `if (!result)` to detect the first step, which
 * breaks when an intermediate result is falsy (0, '', false); it also had dead code after return.
 */

// What it is: a function taking one value and returning one value.
// How to explain it: "Only the first function in the chain may be n-ary; the rest are unary."
export type Fn = (arg: any) => any;

export function pipe<A extends unknown[], R>(
  first: (...args: A) => unknown,
  ...rest: Fn[]
): (...args: A) => R;
export function pipe(): <T>(x: T) => T;
export function pipe(...fns: Fn[]) {
  // reduce with an explicit index so a falsy intermediate value never confuses "first step".
  return function piped(this: unknown, ...args: unknown[]) {
    if (fns.length === 0) return args[0];
    const [first, ...rest] = fns;
    return rest.reduce(
      (acc, fn) => fn(acc),
      (first as (...a: unknown[]) => unknown).apply(this, args)
    );
  };
}

export function compose<A extends unknown[], R>(
  ...fns: [...Fn[], (...args: A) => unknown]
): (...args: A) => R;
export function compose(): <T>(x: T) => T;
export function compose(...fns: Fn[]) {
  // compose is pipe on the reversed list: O(n) time, no mutation of the caller's array.
  return pipe(...(fns.slice().reverse() as [Fn, ...Fn[]]));
}

export default compose;
