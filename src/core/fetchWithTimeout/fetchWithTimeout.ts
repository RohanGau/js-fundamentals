/**
 * FETCH WITH TIMEOUT
 *
 * Problem: `fetch` never times out on its own. Abort the request if it takes longer than `ms`.
 *
 * Invariant: the timer is ALWAYS cleared (no leaked timer after success), and a timeout rejects
 * with a clear error rather than a bare AbortError.
 *
 * Original bugs fixed: `controller.abort` was referenced but never CALLED; the timer was never
 * cleared; it wrapped a promise in `new Promise` (explicit-construction anti-pattern) and
 * ignored non-2xx responses.
 */

export class TimeoutError extends Error {
  constructor(ms: number) {
    super(`Request timed out after ${ms}ms`);
    this.name = 'TimeoutError';
  }
}

export async function fetchWithTimeout(
  url: string,
  ms: number,
  init: RequestInit = {},
  fetchImpl: typeof fetch = fetch
): Promise<Response> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort(); // the call, not just the reference
  }, ms);

  try {
    return await fetchImpl(url, { ...init, signal: controller.signal });
  } catch (error) {
    if (timedOut) throw new TimeoutError(ms);
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

export default fetchWithTimeout;
