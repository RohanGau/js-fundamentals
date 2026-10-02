/**
 * MEMOIZE
 *
 * Cache a pure function's results so repeated calls with the same argument
 * skip the work entirely. The classic follow-up: what is the cache KEY?
 *
 * A Map keyed by the argument itself works for primitives and gives
 * reference-identity semantics for objects -- which is usually what you want,
 * and is why this does not JSON.stringify the arguments.
 */
export function memoize<T, R>(fn: (arg: T) => R): (arg: T) => R {
  const cache = new Map<T, R>();
  return (arg) => {
    if (!cache.has(arg)) cache.set(arg, fn(arg));
    return cache.get(arg)!;
  };
}
export default memoize;
