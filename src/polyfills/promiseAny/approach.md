# Promise.any polyfill (`promiseAny`)

Code: [`promiseAny.ts`](./promiseAny.ts). Tests: [`promiseAny.test.ts`](./promiseAny.test.ts). Demo: [`promiseAny.demo.ts`](./promiseAny.demo.ts). Step through it in [`visualizer.html`](./visualizer.html).

## 1. What it is

`Promise.any(iterable)` fulfils with the **first fulfilled** value. It ignores rejections until all inputs have rejected, then rejects with an `AggregateError` whose `.errors` holds every reason. It is the mirror image of `Promise.all`.

## 2. 30-second interview pitch

> "Same skeleton as `all`, with the roles swapped. The first fulfilment calls `resolve` and wins. Each rejection is stored at its index and a pending counter decrements; when it hits zero I reject with `new AggregateError(errors, message)`. Empty input rejects immediately with an empty `AggregateError`, since there is nothing that could fulfil."

## 3. Spec behaviour matched

| Behaviour            | Implementation                                                                |
| -------------------- | ----------------------------------------------------------------------------- |
| First success wins   | `.then(resolve)`; later calls are ignored                                     |
| Errors kept in order | `errors[index] = err` (index, not arrival order)                              |
| All rejected         | `AggregateError(errors, 'All promises were rejected')`                        |
| Empty iterable       | Rejects with `AggregateError([], ...)`                                        |
| Plain values         | `Promise.resolve(item)`                                                       |
| Differs from `race`  | `race` settles on the first settle (success or failure); `any` skips failures |

## 4. TypeScript choices

- `Promise<T>` from `Iterable<T | Promise<T>>`; native uses `Awaited<T[number]>`.
- `AggregateError` needs `lib: ["ES2021"]` or later in `tsconfig`.
- `errors` is untyped (`any[]`); `unknown[]` would be more honest and matches `AggregateError.errors`.

## 5. Complexity

Time O(n) to subscribe; settles at the first success or the last failure. Space O(n) for the errors array.

## 6. Pitfalls

- Rejecting on the first failure (that is `all`/`race`).
- Pushing errors in arrival order instead of index order.
- Forgetting the empty case; a `pending === 0` check that never runs leaves the promise forever pending.
- `.then(resolve).catch(...)` also catches a throw from `resolve`, which cannot happen; but `.then(resolve, onReject)` is the more precise form.
- Old runtimes lack `AggregateError`; a real polyfill must define it too.

## 7. Follow-up questions

1. Compare `all`, `allSettled`, `race`, `any` in a 4-row table.
2. Use cases: fastest mirror/CDN, fallback endpoints.
3. How would you cancel the slower requests after the winner?
4. Implement `any` with `all` (invert resolve and reject: reject on success, resolve on failure, then flip).
5. What does `.errors` look like for `[Promise.reject(1), Promise.reject(2)]`? `[1, 2]`.
