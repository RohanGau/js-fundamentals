/**
 * RETRY WITH DELAY
 *
 * Problem: call an async function; if it rejects, wait and try again, up to N retries.
 * Resolve with the first success; reject with the LAST error once retries are exhausted.
 *
 * Invariant: `fn` runs at most `retries + 1` times; waits happen only between attempts.
 *
 * Original bugs fixed: it treated a falsy RESOLVED value as failure, logged `ms - 1` as the
 * attempts left, retried one extra time (`retry <= -1`), threw a generic error that lost the
 * real cause, and recursed instead of looping.
 */

export interface RetryOptions {
  /** Extra attempts after the first. Default 3. */
  retries?: number;
  /** Delay between attempts in ms. Default 1000. */
  delayMs?: number;
  /** Multiplier applied to the delay after each failure (1 = fixed, 2 = exponential). Default 1. */
  backoff?: number;
  /** Return false to stop retrying early (e.g. 4xx errors). */
  shouldRetry?: (error: unknown, attempt: number) => boolean;
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function retry<T>(fn: () => Promise<T>, options: RetryOptions = {}): Promise<T> {
  const { retries = 3, delayMs = 1000, backoff = 1, shouldRetry = () => true } = options;
  if (retries < 0 || !Number.isInteger(retries))
    throw new RangeError('retries must be an integer >= 0');

  let wait = delayMs;
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn(); // `await` so a rejection is caught HERE, not by the caller
    } catch (error) {
      if (attempt >= retries || !shouldRetry(error, attempt)) throw error;
      await sleep(wait);
      wait *= backoff;
    }
  }
}

export default retry;
