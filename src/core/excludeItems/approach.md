# excludeItems

This note maps to [`excludeItems.ts`](./excludeItems.ts). Tests: [`excludeItems.test.ts`](./excludeItems.test.ts). Runnable cases: [`excludeItems.demo.ts`](./excludeItems.demo.ts).

## 1. What it is

Remove every item that matches any `{ k, v }` rule, where a rule matches when `item[k] === v`.

## 2. 30-second interview pitch

> Index the exclusion rules once into `Map<key, Set<value>>`, then filter the items: an item is dropped if any of its keys has a value in that key's set. That is O(e + n times k) instead of O(n times e) from scanning every rule for every item.

## 3. Runtime mechanics

- Building the index: `Map.get`, create the `Set` on first use, `add` the value.
- `Set` and `Map` use SameValueZero, so `NaN` matches `NaN` and objects match by reference.
- With no rules the function returns `items.slice()`, a new array, so callers can always mutate the result.
- `filter` returns a new array and does not touch the input items.

## 4. TypeScript choices

- `T extends Record<string, unknown>` keeps the item type in the result instead of widening to a record.
- `ExcludeRule.v` is `unknown` because any value can be compared.
- `index.get(key)?.has(item[key])` uses optional chaining to skip keys with no rule.

## 5. Complexity

- Time: O(e + n times k) for e rules, n items and k keys per item. Space: O(e) for the index.

## 6. Pitfalls

- Object values only match by reference, so a rule with `{ a: 1 }` never excludes a different `{ a: 1 }` object.
- `1` and `'1'` are different values (strict equality).
- Iterating `Object.keys(item)` ignores inherited and symbol keys.
- Scanning all rules per item is the O(n times e) trap.

## 7. Follow-up questions

- What if a rule has several conditions that must all match? (Index by a composite key.)
- How would you support deep paths like `user.role`?
- How would you do it lazily for a stream? (A generator that yields passing items.)
