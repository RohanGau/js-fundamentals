/**
 * ADVANCED CURRYING
 *
 * Problem: the interview follow-ups after plain `curry`:
 * 1. `curryWithPlaceholder(fn)`: lodash-style; `_` skips an argument to be filled later,
 *    so `curried(_, 2)(1)` is `fn(1, 2)`.
 * 2. `curryUntilEmpty(fn)`: arity is unknown (variadic); keep collecting, call `fn` on an empty `()`.
 * 3. `sumChain(1)(2)(3)()`: infinite currying that returns the total on an empty call.
 *
 * Invariant: no state is shared between branches; `const add5 = curried(5)` is reusable forever.
 *
 * Original bugs fixed: the placeholder version mutated `args2` with `shift()` while mapping, only
 * looked at the first 3 args (hard-coded), and `add()` seeded its sum with a stray `2`;
 * `recursionSum` returned on a falsy `b`, so a legitimate `0` ended the chain.
 *
 * Complexity: O(k) per call where k = collected args.
 */

export const _ = Symbol('curry.placeholder');
type Placeholder = typeof _;

export function curryWithPlaceholder<R>(fn: (...args: any[]) => R) {
  const collect = (slots: unknown[]): any => {
    return function curried(this: unknown, ...next: unknown[]) {
      const queue = [...next];
      const merged = slots.map((s) => (s === _ && queue.length ? queue.shift() : s));
      merged.push(...queue);
      const ready = merged.length >= fn.length && merged.slice(0, fn.length).every((v) => v !== _);
      return ready ? fn.apply(this, merged) : collect(merged);
    };
  };
  return collect([]) as (...args: unknown[]) => any;
}

export function curryUntilEmpty<A, R>(fn: (...args: A[]) => R) {
  const collect =
    (soFar: A[]) =>
    (...next: A[]): any =>
      next.length === 0 ? fn(...soFar) : collect([...soFar, ...next]);
  return collect([]);
}

export interface SumChain {
  (): number;
  (...nums: number[]): SumChain;
}

export function sumChain(...first: number[]): SumChain {
  const make = (total: number): SumChain =>
    ((...nums: number[]) =>
      nums.length === 0 ? total : make(total + nums.reduce((a, b) => a + b, 0))) as SumChain;
  const start = make(0);
  return first.length === 0 ? start : (start(...first) as SumChain);
}

export type { Placeholder };
export default curryWithPlaceholder;
