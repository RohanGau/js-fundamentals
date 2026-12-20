/**
 * LRU CACHE and LRU STORAGE
 *
 * 1. `LRUCache<K, V>`: fixed number of entries. `get` marks an entry most recently used;
 *    `put` evicts the least recently used when over capacity. O(1) per op.
 * 2. `LruStorage`: the browser "origin quota" variant. Entries have a byte `size`, the budget
 *    is total bytes, and `makePersistent(origin)` pins an entry so it is never evicted.
 *
 * Mental model: a JS `Map` iterates in insertion order, so delete + re-set moves a key to the
 * "newest" end and `map.keys().next()` is always the oldest. No linked list needed.
 *
 * Original bugs fixed (LRU.js): `getData` returned the raw record and tested a number as an
 * object; the "update existing" branch only worked when the new size was SMALLER and skipped
 * eviction when it grew; `clearData` mis-subtracted size; evicted keys were snapshotted before
 * the loop so a re-set key could be evicted twice; an unused `getTimestamp` was dropped.
 */

export class LRUCache<K, V> {
  private readonly map = new Map<K, V>();

  constructor(readonly capacity: number) {
    if (!Number.isInteger(capacity) || capacity < 1)
      throw new RangeError('capacity must be an integer >= 1');
  }

  get(key: K): V | undefined {
    if (!this.map.has(key)) return undefined;
    const value = this.map.get(key) as V;
    this.map.delete(key);
    this.map.set(key, value); // move to the most recent end
    return value;
  }

  put(key: K, value: V): void {
    this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.capacity) {
      const oldest = this.map.keys().next().value as K;
      this.map.delete(oldest);
    }
  }

  has(key: K): boolean {
    return this.map.has(key); // does NOT refresh recency
  }

  get size(): number {
    return this.map.size;
  }

  keys(): K[] {
    return [...this.map.keys()]; // oldest -> newest
  }
}

export class LruStorage {
  private readonly entries = new Map<string, number>(); // origin -> size, oldest first
  private readonly persistent = new Set<string>();
  private total = 0;

  constructor(readonly capacity: number) {}

  get usedBytes(): number {
    return this.total;
  }

  getData(origin: string): { size: number } | undefined {
    const size = this.entries.get(origin);
    if (size === undefined) return undefined;
    this.entries.delete(origin);
    this.entries.set(origin, size);
    return { size };
  }

  /** Returns false (and changes nothing) when the entry cannot fit even after evicting all non-persistent data. */
  setData(origin: string, size: number): boolean {
    if (size > this.capacity) return false;
    const previous = this.entries.get(origin) ?? 0;
    const hadEntry = this.entries.has(origin);

    // Work out what to evict first, so a failure leaves state untouched.
    let projected = this.total - previous + size;
    const victims: string[] = [];
    for (const key of this.entries.keys()) {
      if (projected <= this.capacity) break;
      if (key === origin || this.persistent.has(key)) continue;
      victims.push(key);
      projected -= this.entries.get(key)!;
    }
    if (projected > this.capacity) return false;

    for (const key of victims) this.remove(key);
    if (hadEntry) this.entries.delete(origin);
    this.entries.set(origin, size);
    this.total = this.total - previous + size;
    return true;
  }

  clearData(origin: string): void {
    this.persistent.delete(origin);
    this.remove(origin);
  }

  makePersistent(origin: string): void {
    this.persistent.add(origin);
  }

  private remove(origin: string): void {
    const size = this.entries.get(origin);
    if (size === undefined) return;
    this.total -= size;
    this.entries.delete(origin);
  }
}

export default LRUCache;
