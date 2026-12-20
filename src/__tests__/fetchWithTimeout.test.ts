import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchWithTimeout, TimeoutError } from '../core/fetchWithTimeout.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const fakeFetch =
  (latency: number): typeof fetch =>
  (_u, init) =>
    new Promise((resolve, reject) => {
      const t = setTimeout(() => resolve(new Response('ok')), latency);
      init?.signal?.addEventListener('abort', () => {
        clearTimeout(t);
        reject(new DOMException('Aborted', 'AbortError'));
      });
    });

describe('fetchWithTimeout', () => {
  it('resolves when the response is fast enough and clears the timer', async () => {
    const p = fetchWithTimeout('/a', 100, {}, fakeFetch(10));
    await vi.advanceTimersByTimeAsync(10);
    expect((await p).ok).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('aborts and rejects with TimeoutError when too slow', async () => {
    const p = fetchWithTimeout('/a', 50, {}, fakeFetch(500));
    const assertion = expect(p).rejects.toBeInstanceOf(TimeoutError);
    await vi.advanceTimersByTimeAsync(50);
    await assertion;
  });

  it('propagates non-timeout errors unchanged', async () => {
    const failing: typeof fetch = () => Promise.reject(new Error('net'));
    await expect(fetchWithTimeout('/a', 50, {}, failing)).rejects.toThrow('net');
    expect(vi.getTimerCount()).toBe(0);
  });
});
