/**
 * PARTIAL APPLICATION
 *
 * Problem: pre-fill the leading arguments of a function and get back a function that takes the
 * rest. Unlike `curry`, the arity is not tracked: one call supplies everything that is left.
 * `fn.bind(thisArg, ...args)` does the same natively, plus a `this` binding.
 *
 * Invariant: `partial(fn, a, b)(c)` === `fn(a, b, c)`; `this` of the returned function is forwarded.
 */

// What it is: tuple-aware generics. `Pre` is the bound prefix, `Rest` the remaining parameters.
// How to explain it: "Variadic tuple types let TS infer exactly which params are left."
export function partial<Pre extends unknown[], Rest extends unknown[], R>(
  fn: (...args: [...Pre, ...Rest]) => R,
  ...preset: Pre
): (...rest: Rest) => R {
  return function partiallyApplied(this: unknown, ...rest: Rest): R {
    return fn.apply(this, [...preset, ...rest]);
  };
}

export default partial;
