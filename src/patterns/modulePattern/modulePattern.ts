/**
 * MODULE PATTERN (IIFE + closure)
 *
 * Problem: expose a small public API while keeping state private, without classes or `#private`.
 *
 * Mental model: a function call creates a scope; whatever it returns is the public surface and
 * everything else lives only in the closure. Before ES modules this was the way to get privacy.
 *
 * Invariant: `count` is unreachable except through the returned methods.
 *
 * Original bug fixed: `counter = CounterModule` assigned an undeclared global (throws in strict
 * mode); methods logged instead of returning values, so they were untestable.
 */

export interface CounterModule {
  increment(): number;
  decrement(): number;
  value(): number;
}

export function createCounter(initial = 0): CounterModule {
  let count = initial; // private: no property access can reach this

  return {
    increment: () => ++count,
    decrement: () => --count,
    value: () => count,
  };
}

/** The classic singleton module: an IIFE evaluated once. */
export const counterModule: CounterModule = (() => createCounter())();

export default createCounter;
