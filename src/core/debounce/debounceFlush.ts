/**
 * # Debounce with Cancel & Flush
 *
 * Delays invoking `fn` until `wait` ms have elapsed since the last call, while
 * exposing two imperative lifecycle controls:
 * - `.cancel()` — aborts any pending timer and drops retained `this` / arguments.
 * - `.flush()` — if a call is pending, executes it immediately and clears the timer.
 */

// 1. Callable Object Interface with Control Methods
// What it is: Describes a function signature `(...args: TArgs): void` that also
// carries `.cancel()` and `.flush()` properties on the function object itself.
// How to explain it: "Functions in JavaScript are first-class objects, so we can
// attach lifecycle methods directly to the returned wrapper. A callable interface
// models both the call signature and the control API in one type."
export interface DebounceFlush<TArgs extends unknown[]> {
  (...args: TArgs): void;
  cancel: () => void;
  flush: () => void;
}

// 2. Variadic Tuple Generic (`TArgs extends unknown[]`) + `(...args: TArgs) => unknown`
// What it is: Captures the exact positional parameter tuple of `fn` and spreads
// it onto the returned wrapper while treating `fn`'s return value as ignored (`unknown`).
// How to explain it: "Using `TArgs extends unknown[]` instead of `any[]` preserves
// exact argument types and arity on the debounced wrapper, while `=> unknown`
// signals that `fn` may return anything (including a Promise) without `debounceFlush`
// consuming it."
export function debounceFlush<TArgs extends unknown[]>(
  fn: (...args: TArgs) => unknown,
  wait: number = 0,
): DebounceFlush<TArgs> {
  // 3. Environment-Agnostic Timer Handle (`ReturnType<typeof setTimeout> | null`)
  // What it is: Resolves to `number` in browsers or `NodeJS.Timeout` under `@types/node`.
  // How to explain it: "Using `ReturnType<typeof setTimeout>` avoids hardcoding
  // `number`, keeping the helper portable across DOM, Node.js, and Vitest."
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  // 4. Shared Closure State (`context` and `functionArgs`) + Top Type `unknown`
  // What it is: Stores the latest `this` binding (`unknown`, which already absorbs
  // `null` as TypeScript's top type—writing `unknown | null` is redundant) and
  // the latest argument tuple (`TArgs | null`).
  // How to explain it: "Unlike basic debounce where only the `setTimeout` callback
  // needs `this` and `args`, `.flush()` must be able to invoke the pending call from
  // outside the timer callback—so both `context` and `functionArgs` live in outer
  // closure state."
  let context: unknown = null;
  let functionArgs: TArgs | null = null;

  // 5. Re-entrancy-Safe Helper (`invoke`) with Pre-Call Snapshot & Reset
  // What it is: Captures `currentContext` and `currentArgs`, resets closure state
  // to `null` *before* calling `fn.apply(...)`, and narrows `currentArgs !== null`.
  // How to explain it: "Resetting `context` and `functionArgs` BEFORE `fn.apply(...)`
  // prevents two subtle bugs: (1) if `fn` itself recursively calls `debounced(...)`,
  // resetting after `fn` would clobber the new call's state; (2) if `fn` throws,
  // stale references are not leaked. The `currentArgs !== null` check narrows
  // `TArgs | null` to `TArgs` safely under `strictNullChecks`."
  function invoke(): void {
    const currentContext = context;
    const currentArgs = functionArgs;
    context = null;
    functionArgs = null;
    if (currentArgs !== null) {
      fn.apply(currentContext, currentArgs);
    }
  }

  // 6. Explicit `this: unknown` Context Parameter + Localized Type Assertion
  // What it is: A compile-time-only `this` parameter allowing dynamic `this`
  // forwarding via `fn.apply`, paired with `as DebounceFlush<TArgs>` while
  // `.cancel` and `.flush` are attached on the next lines.
  // How to explain it: "Under `strict` / `noImplicitThis`, TypeScript rejects `this`
  // inside a standalone function unless typed. `this: unknown` preserves caller
  // method binding safely, and the localized assertion bridges the two-step method
  // attachment pattern."
  const debounced = function (this: unknown, ...args: TArgs): void {
    context = this;
    functionArgs = args;

    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }

    timeoutId = setTimeout(() => {
      timeoutId = null;
      invoke();
    }, wait);
  } as DebounceFlush<TArgs>;

  // 7. Memory-Safe `.cancel()` (Timer + Retained Reference Cleanup)
  // What it is: Cancels any active timer AND clears `context` / `functionArgs`.
  // How to explain it: "Clearing `timeoutId` alone stops the callback from firing,
  // but leaving `context` and `functionArgs` populated in the closure retains the
  // last `this` object (e.g., an unmounted component/DOM node) and arguments until
  // the next call. Nulling both prevents closure memory leaks."
  debounced.cancel = (): void => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
    context = null;
    functionArgs = null;
  };

  // 8. Guarded `.flush()` (Immediate Trailing Execution Only When Pending)
  // What it is: Checks `timeoutId !== null` before clearing the timer and calling
  // `invoke()`, making `.flush()` a safe no-op when nothing is pending.
  // How to explain it: "Guarding on `timeoutId !== null` guarantees `.flush()` is
  // idempotent—calling it twice or when idle will never invoke `fn` spuriously
  // (e.g., on form submit or `pagehide`/`beforeunload`)."
  debounced.flush = (): void => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
      invoke();
    }
  };

  return debounced;
}

export default debounceFlush;

// ## 1) State Machine & Lifecycle
//
// `timeoutId !== null` is the single source of truth for **"is a call currently pending?"**:
//
// * **Idle (`timeoutId === null`):** `context` and `functionArgs` are `null`; `.cancel()` and `.flush()` are no-ops.
// * **Pending (`timeoutId !== null`):** Latest `this` and `args` are buffered in the closure.
//   * Another `debounced(...)` call overwrites `context`/`functionArgs` and restarts the timer.
//   * Timer expiry sets `timeoutId = null` and calls `invoke()`.
//   * `.flush()` cancels the timer, sets `timeoutId = null`, and immediately calls `invoke()`.
//   * `.cancel()` cancels the timer and nulls `timeoutId`, `context`, and `functionArgs` without calling `fn`.
//
// ---
//
// ## 2) Why `invoke()` Clears State Before `fn.apply(...)`
//
// 1. **Re-entrancy safety:** If `fn` calls `debounced(...)` synchronously inside its body, clearing state *after* `fn.apply` would wipe out the newly scheduled call's `context` and `functionArgs`.
// 2. **Exception safety:** If `fn` throws synchronously, clearing beforehand avoids retaining stale references.
//
// ---
//
// ## 3) Complexity & Senior 7+ YOE Follow-Ups
//
// * **Time / Space:** $O(1)$ per call, `.cancel()`, and `.flush()`; $O(1)$ retained closure slots (cleared on settle or cancel).
// * **Typed return on `.flush()`:** Add a second generic `<TArgs extends unknown[], TResult = unknown>` so `flush(): TResult | undefined` returns `fn`'s result when flushed (matching Lodash's `debounced.flush()`).
// * **Browser lifecycle pairing:** Commonly paired with `visibilitychange` / `pagehide` to flush unsaved autosave drafts before tab close.
