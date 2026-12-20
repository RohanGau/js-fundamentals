/**
 * MEMOIZE FOR ANY NUMBER OF ARGUMENTS
 *
 * Problem: `memoize(fn)` for functions taking several arguments (and `this`-aware), with an
 * optional `resolver` to choose the cache key, and `clear()`.
 *
 * Default key: the argument LIST compared by identity, stored in a trie of Maps (one level per
 * argument). No JSON.stringify: it collapses `undefined`/functions, throws on cycles and BigInt,
 * and makes `{a:1}` equal to a different `{a:1}` object.
 *
 * Invariant: `fn` runs once per distinct key; falsy results (0, '', false, null, undefined) are
 * cached like any other.
 *
 * Original bugs fixed: `if (cache[key])` re-ran `fn` whenever the cached value was falsy;
 * `JSON.stringify(arguments)` gave `{"0":1}`-style keys and collided across types; the "deep"
 * version ignored `fn` arity and reduced all arguments through a binary `fn` seeded with 0.
 *
 * Complexity: lookup O(k) in the number of arguments; memory grows with distinct keys (no
 * eviction; see `lru` for a bounded cache).
 */

type Node<R> = { children: Map<unknown, Node<R>>; has: boolean; value?: R };
const node = <R>(): Node<R> => ({ children: new Map(), has: false });

export interface Memoized<A extends unknown[], R, T = unknown> {
  (this: T, ...args: A): R;
  clear: () => void;
}

export function memoizeVariadic<A extends unknown[], R, T = unknown>(
  fn: (this: T, ...args: A) => R,
  resolver?: (...args: A) => unknown
): Memoized<A, R, T> {
  let root = node<R>();

  function memoized(this: T, ...args: A): R {
    const keyParts: unknown[] = resolver ? [resolver(...args)] : args;
    let cur = root;
    for (const part of keyParts) {
      let next = cur.children.get(part);
      if (!next) cur.children.set(part, (next = node<R>()));
      cur = next;
    }
    if (!cur.has) {
      cur.value = fn.apply(this, args); // if fn throws, nothing is cached
      cur.has = true;
    }
    return cur.value as R;
  }

  memoized.clear = () => {
    root = node<R>();
  };
  return memoized;
}

export default memoizeVariadic;
