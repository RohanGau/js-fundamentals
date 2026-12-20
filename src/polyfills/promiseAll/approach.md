# Promise.all polyfill (`promiseAll`)

Code: [`promiseAll.ts`](./promiseAll.ts). Tests: [`promiseAll.test.ts`](./promiseAll.test.ts). Demo: [`promiseAll.demo.ts`](./promiseAll.demo.ts). Step through it in [`visualizer.html`](./visualizer.html).

## 1. What it is

`Promise.all(iterable)` returns a promise that fulfils with an array of all results, in input order, once every input has fulfilled. It rejects as soon as any input rejects (fail-fast), with that first reason.

## 2. 30-second interview pitch

> "I return a new Promise and drain the iterable into an array. Empty input resolves to `[]` immediately. I preallocate a results array and keep a counter. For each item I wrap it in `Promise.resolve`, so plain values and thenables work, and write the value at its original index, not in completion order. When the counter equals the length I resolve. Any rejection calls `reject` directly. After the first settle, later calls are no-ops, which is how fail-fast works."

## 3. Spec behaviour matched

| Behaviour           | Implementation                                                         |
| ------------------- | ---------------------------------------------------------------------- |
| Order               | `results[index] = value`; completion order is irrelevant               |
| Non-promise values  | `Promise.resolve(item)` normalizes values and thenables                |
| Empty iterable      | Resolves `[]` synchronously inside the executor                        |
| Fail-fast           | First `reject` wins; later settlement calls are ignored by the promise |
| Never settles twice | Native promise semantics guarantee it                                  |
| Non-iterable input  | `Array.from` throws inside the executor, so the promise rejects        |
| Always async        | Result is a Promise; resolution happens in microtasks                  |

## 4. TypeScript choices

- `Iterable<T | Promise<T>>` returns `Promise<T[]>`. Native uses `Awaited<T>` and tuple overloads (`Promise.all([1, Promise.resolve('a')])` gives `[number, string]`); this version collapses to a homogeneous `T[]`. Be ready to discuss variadic tuple mapped types.
- `results` is `new Array(items.length)` so assignment by index works without `push`.

## 5. Complexity

Time O(n) to subscribe plus the time of the slowest input (success) or fastest failure. Space O(n).

## 6. Pitfalls

- `push` instead of index assignment returns results in completion order.
- Using `results.length` as the completion test: assigning `results[5]` first already makes `length` 6. Use a counter.
- Forgetting `Promise.resolve`, so a plain value has no `.then`.
- Assuming other promises are cancelled on rejection. They are not; they keep running and their results are ignored.
- Unhandled rejections: after the first rejection, later rejections are handled here by the attached `catch`, so no unhandled warnings.
- `.then(a).catch(b)` also catches errors thrown inside `a`; `.then(a, b)` would not. Here `a` cannot throw, so both work.

## 7. Follow-up questions

1. Implement `Promise.allSettled`, `Promise.race`, `Promise.any`.
2. Add a concurrency limit (pool of N workers).
3. Preserve typed tuples in the signature.
4. What is the difference between `all` and `allSettled` for error handling?
5. How would you cancel the losers? `AbortController`, passed to the work, not to the promise.
