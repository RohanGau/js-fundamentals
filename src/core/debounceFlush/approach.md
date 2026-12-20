# debounce with cancel and flush

This note maps to [`debounceFlush.ts`](./debounceFlush.ts). Tests: [`debounceFlush.test.ts`](./debounceFlush.test.ts). Runnable cases: [`debounceFlush.demo.ts`](./debounceFlush.demo.ts).

## 1. What it is

A debounced function with an imperative API, like lodash `debounce(...).cancel()` and `.flush()`.

## 2. 30-second interview pitch

> Same trailing-edge debounce, plus two lifecycle controls. `cancel` drops the pending call and the retained `this` and arguments. `flush` runs the pending call immediately and clears the timer. Use `flush` before navigation or on blur so the last value is not lost, and `cancel` on unmount.

## 3. Runtime mechanics

- The closure keeps `timeoutId`, `context` (the last `this`) and `functionArgs` (the last arguments).
- `invoke()` copies them to locals, clears the fields, then calls `fn.apply`. Clearing first means a re-entrant call from inside `fn` starts clean and nothing leaks.
- `flush()` only does something when a timer is pending, so calling it twice runs `fn` once.
- `cancel()` nulls the retained arguments so large objects can be garbage collected.

## 4. TypeScript choices

- `DebounceFlush<TArgs>` is a callable interface with `cancel` and `flush`.
- `TArgs extends unknown[]` keeps the argument tuple. `functionArgs: TArgs | null` makes "nothing pending" explicit.
- The `as DebounceFlush<TArgs>` assertion is localized to the creation expression, then the two methods are attached.

## 5. Complexity

- Time: O(1) per call, `cancel` and `flush`. Space: O(1) plus the retained last arguments.

## 6. Pitfalls

- Without nulling `context` and `functionArgs`, a cancelled debounce keeps its last arguments alive.
- `flush` with nothing pending must not call `fn` (covered by tests).
- Calling `fn` before clearing state lets a re-entrant call be overwritten.

## 7. Follow-up questions

- How would you return the last result of `fn` from `flush`?
- Add `pending()` to ask if a call is waiting.
- How does `maxWait` interact with `flush`?
