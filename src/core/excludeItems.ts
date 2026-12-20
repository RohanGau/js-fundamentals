/**
 * EXCLUDE ITEMS
 *
 * Problem: given `items` (objects) and `excludes` (`{k, v}` pairs), drop every item that has
 * `item[k] === v` for ANY exclude pair. Keys not mentioned in `excludes` are ignored.
 *
 * Mental model: index excludes into `Map<key, Set<value>>` once (O(e)), then each item is checked
 * in O(keys of item) with O(1) lookups. Total O(e + n * k) instead of O(n * e).
 *
 * Note: Set uses SameValueZero, so NaN matches NaN and object values match by reference.
 */

export interface ExcludeRule {
  k: string;
  v: unknown;
}

export function excludeItems<T extends Record<string, unknown>>(
  items: T[],
  excludes: ExcludeRule[]
): T[] {
  const index = new Map<string, Set<unknown>>();
  for (const { k, v } of excludes) {
    let set = index.get(k);
    if (!set) index.set(k, (set = new Set()));
    set.add(v);
  }
  if (index.size === 0) return items.slice();

  return items.filter((item) => {
    for (const key of Object.keys(item)) {
      if (index.get(key)?.has(item[key])) return false;
    }
    return true;
  });
}

export default excludeItems;
