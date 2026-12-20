/**
 * DEEP FREEZE
 *
 * Problem: `Object.freeze` is shallow. Freeze an object and everything reachable from it.
 *
 * Invariant: every own property value that is an object or function is frozen too; cycles
 * terminate (visited set); the same reference is returned.
 *
 * Original bugs fixed: `for (key of ...)` leaked a global `key`; `typeof null === 'object'`
 * crashed on null values; cycles recursed forever; only enumerable string keys were visited
 * (symbols and non-enumerable props were skipped).
 *
 * Note: frozen typed arrays with elements throw in `Object.freeze`; Map/Set contents stay mutable.
 */

export type DeepReadonly<T> = T extends (...args: any[]) => unknown
  ? T
  : T extends object
    ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
    : T;

export function deepFreeze<T>(value: T, seen: WeakSet<object> = new WeakSet()): DeepReadonly<T> {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) {
    return value as DeepReadonly<T>;
  }
  const obj = value as unknown as object;
  if (seen.has(obj)) return value as DeepReadonly<T>;
  seen.add(obj);

  // Reflect.ownKeys = strings + symbols + non-enumerable, which Object.keys misses.
  for (const key of Reflect.ownKeys(obj)) {
    const desc = Object.getOwnPropertyDescriptor(obj, key)!;
    if ('value' in desc) deepFreeze(desc.value, seen); // skip getters: calling them has side effects
  }
  return Object.freeze(obj) as DeepReadonly<T>;
}

export default deepFreeze;
