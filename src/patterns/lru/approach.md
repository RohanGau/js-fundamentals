# LRU Cache and LRU Storage

Code: [`lru.ts`](./lru.ts), tests: [`lru.test.ts`](./lru.test.ts), step through it in [`visualizer.html`](./visualizer.html).

## 1. What it is

- `LRUCache<K, V>`: fixed entry count. `get` marks a key most recently used; `put` evicts the least recently used key when over capacity.
- `LruStorage`: browser "origin quota" variant. Entries have a byte size, the budget is total bytes, and `makePersistent(origin)` pins an entry so it is never evicted.

## 2. 30-second interview pitch

> "The classic answer is a hash map plus a doubly linked list. In JavaScript a `Map` already iterates in insertion order, so delete-then-set moves a key to the newest end and `map.keys().next()` is always the oldest. That gives O(1) get and put with no hand-written list."

## 3. Runtime mechanics

- Recency order lives in the Map insertion order: oldest first, newest last.
- `get`: if present, delete + re-set (move to the end). `put`: delete + set (so updating also refreshes), then evict `keys().next().value` while size > capacity.
- `has` deliberately does not refresh recency (a peek). `keys()` returns oldest to newest for tests and debugging.
- `LruStorage.setData` plans first: it computes the victims (oldest, non-persistent, not the key being updated) before touching state. If it still cannot fit, it returns `false` and changes nothing, so failure is atomic.
- Updating an existing origin subtracts its previous size before projecting, so growing an entry correctly evicts others.

## 4. TypeScript typing choices

- Generic `<K, V>` with `Map<K, V>`; `get` returns `V | undefined` so a cached `undefined` value is ambiguous (use `has` or a sentinel if that matters).
- `capacity` is a `readonly` constructor parameter property; the constructor throws `RangeError` for non-integers or values below 1.
- `keys().next().value as K`: `IteratorResult.value` is typed `K | undefined`; the size check guarantees it exists.

## 5. Complexity

- `get`, `put`, `has`: O(1) average (Map hash operations; delete and re-insert are O(1)). Space O(capacity).
- `LruStorage.setData`: O(n) worst case, scanning entries for victims.

## 6. Pitfalls

- Forgetting delete before set: Map keeps the original position when re-setting an existing key.
- Evicting before inserting an update to an existing key (evicting something needlessly).
- Treating `get` of a falsy value (`0`, `''`) as a miss; test with `has`, not truthiness.
- Capacity 0 makes `put` insert then immediately evict itself; reject it.
- Snapshotting victims, then re-setting one of them (the original double-evict bug).
- Persistent entries can make the cache impossible to satisfy: must return failure, not loop.

## 7. Follow-up questions

- Implement with a doubly linked list + Map and explain why the Map trick is the same structure.
- LFU, TTL expiry, or 2Q/ARC: what changes?
- Thread-safety or async `get` with in-flight de-duplication (cache the promise).
- Size-weighted eviction (this repo's `LruStorage`) and why failure must be atomic.
- Memory: `WeakMap` cannot be LRU because it cannot be iterated.
