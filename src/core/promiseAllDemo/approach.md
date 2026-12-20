# Promise.all (native behaviour)

This note maps to [`promiseAllDemo.ts`](./promiseAllDemo.ts). Tests: [`promiseAllDemo.test.ts`](./promiseAllDemo.test.ts). Runnable cases: [`promiseAllDemo.demo.ts`](./promiseAllDemo.demo.ts). Step through it in [`visualizer.html`](./visualizer.html).

## 1. What it is

A teaching demo of the native `Promise.all` with a resolved promise, a plain value and a delayed promise. For the hand-written version see `src/polyfills/promiseAll`.

## 2. 30-second interview pitch

> Promise.all takes iterable input, treats non-promises as resolved values, and fulfils with an array of results in INPUT order once every item fulfils. It rejects as soon as one rejects (fail fast) with that reason. The others are not cancelled; they keep running and their results are ignored. See the visualizer for how it compares with `allSettled`, `race` and `any`.

## 3. Runtime mechanics

- `Promise.all` wraps each item with `Promise.resolve`, so `42` becomes a fulfilled promise.
- The result array keeps input order even though `p3` settles last and `p1` first.
- Total time is the slowest item (about 100 ms here), not the sum, because the work started together.
- The first rejection settles the result promise at once; later settlements are ignored.
- An empty iterable fulfils immediately with `[]`.

## 4. TypeScript choices

- The return type is inferred as `Promise<[number, number, unknown]>`. `Promise.all` uses a tuple-preserving overload, so positions keep their types.
- `new Promise((resolve) => ...)` without a type argument gives `Promise<unknown>`; pass `<string>` when you want a typed result.

## 5. Complexity

- Time: max over items for parallel work. Space: O(n) for the result array.

## 6. Pitfalls

- One failure discards every other result. Use `allSettled` when you need all outcomes.
- It does not limit concurrency; a thousand fetches start at once (see `AsynTaskQueue`).
- Using `await` in a loop makes it sequential and slower.
- Rejections of the losing promises are still handled internally, so no unhandled rejection is reported.

## 7. Follow-up questions

- When do you use `allSettled`, `race` or `any`?
- Implement `Promise.all` yourself and keep the result order. (See the polyfill.)
- How do you add a timeout to a `Promise.all`? How do you cancel the rest?
