/**
 * THROTTLE WITH LEADING / TRAILING EDGES
 *
 * Problem: run `fn` at most once per `wait` ms. `leading` fires on the first call of a burst,
 * `trailing` fires once more with the LAST arguments of the burst when the window closes.
 * A `cancel()` drops the pending trailing call.
 *
 * Invariant: two executions are never closer than `wait` ms; with `trailing` the final call of a
 * burst is never lost; with neither edge enabled `fn` never runs.
 *
 * Original bugs fixed: with `leading: false` the first call's args were not remembered, so the
 * trailing edge fired with nothing (or the burst was dropped); `this` was captured once from the
 * first call instead of the last; the `advanceThrottle` variant used `setInterval` and a typo'd
 * `trailig` option; no way to cancel.
 *
 * Complexity: O(1) time and space per call.
 */

export interface ThrottleOptions {
  /** Run on the first call of a burst. Default true. */
  leading?: boolean;
  /** Run once more with the latest args when the window closes. Default true. */
  trailing?: boolean;
}

export interface Throttled<A extends unknown[]> {
  (...args: A): void;
  cancel: () => void;
}

export function throttleLeadingTrailing<A extends unknown[]>(
  fn: (this: unknown, ...args: A) => void,
  wait: number,
  { leading = true, trailing = true }: ThrottleOptions = {}
): Throttled<A> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let pendingArgs: A | undefined;
  let pendingThis: unknown;

  const startWindow = () => {
    timer = setTimeout(() => {
      timer = undefined;
      if (trailing && pendingArgs) {
        const args = pendingArgs;
        const ctx = pendingThis;
        pendingArgs = undefined;
        pendingThis = undefined;
        fn.apply(ctx, args);
        startWindow(); // the trailing run opens a new window, so spacing stays >= wait
      }
    }, wait);
  };

  function throttled(this: unknown, ...args: A) {
    if (timer === undefined) {
      if (leading) fn.apply(this, args);
      else {
        pendingArgs = args;
        pendingThis = this;
      }
      startWindow();
    } else {
      pendingArgs = args;
      pendingThis = this;
    }
  }

  throttled.cancel = () => {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
    pendingArgs = undefined;
    pendingThis = undefined;
  };

  return throttled;
}

export default throttleLeadingTrailing;
