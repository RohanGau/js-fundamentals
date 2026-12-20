# dataMerge (merge sessions by user)

This note maps to [`dataMerge.ts`](./dataMerge.ts). Tests: [`dataMerge.test.ts`](./dataMerge.test.ts). Runnable cases: [`dataMerge.demo.ts`](./dataMerge.demo.ts).

## 1. What it is

A group-by-and-merge exercise: given gym sessions `{ user, duration, equipment[] }`, return one entry per user with the total duration and the unique, sorted equipment.

## 2. 30-second interview pitch

> Group sessions by `user` in a `Map`, add durations, union the equipment with a `Set`, and return one record per user with equipment sorted. One pass over the input, O(n) map operations plus a sort of each user's equipment.

## 3. Runtime mechanics

- `Map<number, Session>` keeps insertion order, so output order is the first appearance of each user.
- The first session for a user is copied into a new object, so the input records are not mutated. Later sessions add to that copy.
- A `Set` removes duplicate equipment; `Array.from(set).sort()` makes output deterministic (default sort is by UTF-16 code unit).

## 4. TypeScript choices

- `Map<number, Session>` states the key type. A plain object would turn keys into strings.
- The source types equipment as `String[]` (the boxed wrapper). Use primitive `string[]`; the boxed type rejects ordinary string arrays in some assignments and is flagged by lint rules.

## 5. Complexity

- Time: O(n + sum of e log e) where e is the equipment count per user (the sort). Space: O(u + total unique equipment) for u users.

## 6. Pitfalls

- Sorting inside the loop re-sorts on every merge; sort once at the end to save work.
- Mutating `existing.duration` is safe only because it is a copy; mutating the input would be a bug.
- Default `sort()` is lexicographic, which matters for numbers but not for these strings.

## 7. Follow-up questions

- How would you keep the first-seen equipment order instead of sorting?
- How do you generalise to any key and merge strategy? (Pass a `keyOf` and a `merge` callback.)
- What changes if the data streams in? (Keep the Map; emit on demand.)
