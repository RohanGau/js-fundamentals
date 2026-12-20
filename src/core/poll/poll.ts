/**
 * POLLING
 *
 * Problem: call an async `task` repeatedly every `intervalMs` until `until(result)` is true,
 * then resolve with that result. Support a max attempt count and cancellation via AbortSignal.
 *
 * Uses recursive setTimeout (wait AFTER the task finishes), so a slow task never overlaps
 * itself the way setInterval would.
 *
 * Invariant: at most one task in flight; after abort or resolve no timer is left pending.
 *
 * Original bugs fixed (polling.html): `stop()` called `clearInterval` on a `setTimeout` id,
 * a new poll could start while the old timer id was still stored, and there was no terminal
 * condition or error path.
 *
 * Complexity: O(1) space; time is attempts * (task + interval).
 */

export interface PollOptions<T> {
  /** Delay between the end of one attempt and the start of the next. Default 1000. */
  intervalMs?: number;
  /** Stop and resolve when this returns true. Default: any resolved value. */
  until?: (result: T, attempt: number) => boolean;
  /** Reject with PollTimeoutError after this many attempts. Default: unlimited. */
  maxAttempts?: number;
  signal?: AbortSignal;
}

export class PollTimeoutError extends Error {
  constructor(public readonly attempts: number) {
    super(`Polling gave up after ${attempts} attempts`);
    this.name = 'PollTimeoutError';
  }
}

export function poll<T>(
  task: (attempt: number) => Promise<T>,
  { intervalMs = 1000, until = () => true, maxAttempts = Infinity, signal }: PollOptions<T> = {}
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let settled = false;

    const finish = (fn: () => void) => {
      if (settled) return;
      settled = true;
      if (timer !== undefined) clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
      fn();
    };
    const onAbort = () => finish(() => reject(signal!.reason));

    if (signal?.aborted) return onAbort();
    signal?.addEventListener('abort', onAbort, { once: true });

    const run = async (attempt: number) => {
      try {
        const result = await task(attempt);
        if (settled) return; // aborted while the task was in flight
        if (until(result, attempt)) return finish(() => resolve(result));
        if (attempt >= maxAttempts) return finish(() => reject(new PollTimeoutError(attempt)));
        timer = setTimeout(() => run(attempt + 1), intervalMs);
      } catch (error) {
        finish(() => reject(error));
      }
    };
    void run(1);
  });
}

export default poll;
