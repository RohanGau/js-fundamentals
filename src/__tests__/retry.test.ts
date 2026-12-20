import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { retry } from '../core/retry.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('retry', () => {
  it('returns immediately on success, even for falsy values', async () => {
    const fn = vi.fn().mockResolvedValue(0);
    await expect(retry(fn)).resolves.toBe(0);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('retries then succeeds', async () => {
    const fn = vi.fn().mockRejectedValueOnce(new Error('a')).mockResolvedValue('ok');
    const p = retry(fn, { retries: 3, delayMs: 100 });
    await vi.advanceTimersByTimeAsync(100);
    await expect(p).resolves.toBe('ok');
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('runs retries + 1 attempts then rejects with the last error', async () => {
    const fn = vi.fn().mockRejectedValue(new Error('last'));
    const p = retry(fn, { retries: 2, delayMs: 10 });
    const assertion = expect(p).rejects.toThrow('last');
    await vi.advanceTimersByTimeAsync(1000);
    await assertion;
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('applies backoff', async () => {
    const fn = vi.fn().mockRejectedValue(new Error('x'));
    const p = retry(fn, { retries: 2, delayMs: 100, backoff: 2 }).catch(() => {});
    await vi.advanceTimersByTimeAsync(99);
    expect(fn).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1); // t=100
    expect(fn).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(199);
    expect(fn).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1); // t=300
    expect(fn).toHaveBeenCalledTimes(3);
    await p;
  });

  it('stops early when shouldRetry returns false', async () => {
    const fn = vi.fn().mockRejectedValue(new Error('fatal'));
    await expect(retry(fn, { retries: 5, shouldRetry: () => false })).rejects.toThrow('fatal');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('rejects invalid retries', async () => {
    await expect(retry(async () => 1, { retries: -1 })).rejects.toBeInstanceOf(RangeError);
  });
});
