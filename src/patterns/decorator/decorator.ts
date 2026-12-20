/**
 * DECORATOR PATTERN
 *
 * Problem: add behaviour (logging, analytics, timing) around an existing method without editing
 * the original class and without subclass explosion.
 *
 * Mental model: a decorator takes a thing and returns the same-shaped thing that does extra work
 * before/after delegating. `withBefore` does that for one method; `withLogging` is a HOF for any
 * function; `decorateMethod` wraps an object's method immutably.
 *
 * Invariant: the original object is never mutated; `this` and arguments are forwarded; the return
 * value is passed through.
 *
 * Original bug fixed: it reassigned `button.click` on the same instance (mutation, and stacking
 * two decorators lost the first on re-decoration order), and the JSX example was not valid JS.
 * React HOCs follow the same idea: `const Logged = withLogging(Button)`.
 */

export type AnyFn = (...args: any[]) => any;

/** Wrap a function: run `before` then the original, forwarding this/args/return. */
export function withBefore<F extends AnyFn>(fn: F, before: (...args: Parameters<F>) => void): F {
  return function decorated(this: unknown, ...args: Parameters<F>) {
    before(...args);
    return fn.apply(this, args);
  } as F;
}

/** Log every call (and the result) through the given sink. */
export function withLogging<F extends AnyFn>(
  fn: F,
  sink: (line: string) => void,
  name = fn.name || 'fn'
): F {
  return function logged(this: unknown, ...args: Parameters<F>) {
    sink(`${name}(${args.map((a) => JSON.stringify(a)).join(', ')})`);
    const result = fn.apply(this, args);
    sink(`${name} -> ${JSON.stringify(result)}`);
    return result;
  } as F;
}

/** Return a NEW object (same prototype) whose `method` is wrapped; the original is untouched. */
export function decorateMethod<T extends object, K extends keyof T>(
  target: T,
  method: K,
  wrap: (original: T[K] & AnyFn) => T[K] & AnyFn
): T {
  const clone = Object.create(
    Object.getPrototypeOf(target),
    Object.getOwnPropertyDescriptors(target)
  ) as T;
  const original = (target[method] as T[K] & AnyFn).bind(clone) as T[K] & AnyFn;
  Object.defineProperty(clone, method, {
    value: wrap(original),
    writable: true,
    configurable: true,
  });
  return clone;
}

export default withBefore;
