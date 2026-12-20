import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { poll, PollTimeoutError } from './poll.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('poll', () => {
  it('resolves on the first attempt when no condition is given', async () => {
    const task = vi.fn().mockResolvedValue('x');
    await expect(poll(task)).resolves.toBe('x');
    expect(task).toHaveBeenCalledTimes(1);
  });

  it('keeps polling until the condition holds', async () => {
    let n = 0;
    const task = vi.fn(async () => ++n);
    const p = poll(task, { intervalMs: 100, until: (r) => r >= 3 });
    await vi.advanceTimersByTimeAsync(200);
    await expect(p).resolves.toBe(3);
    expect(task).toHaveBeenCalledTimes(3);
  });

  it('passes the attempt number (1-based)', async () => {
    const seen: number[] = [];
    const p = poll(async (a) => seen.push(a), { intervalMs: 10, until: (_r, a) => a === 2 });
    await vi.advanceTimersByTimeAsync(10);
    await p;
    expect(seen).toEqual([1, 2]);
  });

  it('rejects with PollTimeoutError after maxAttempts', async () => {
    const task = vi.fn().mockResolvedValue(false);
    const p = poll(task, { intervalMs: 10, until: Boolean, maxAttempts: 3 });
    const assertion = expect(p).rejects.toBeInstanceOf(PollTimeoutError);
    await vi.advanceTimersByTimeAsync(100);
    await assertion;
    expect(task).toHaveBeenCalledTimes(3);
  });

  it('rejects when the task throws', async () => {
    await expect(poll(async () => Promise.reject(new Error('net')))).rejects.toThrow('net');
  });

  it('abort rejects and leaves no timer behind', async () => {
    const ac = new AbortController();
    const task = vi.fn().mockResolvedValue(false);
    const p = poll(task, { intervalMs: 100, until: Boolean, signal: ac.signal });
    const assertion = expect(p).rejects.toBeDefined();
    await vi.advanceTimersByTimeAsync(0);
    ac.abort();
    await assertion;
    expect(vi.getTimerCount()).toBe(0);
    await vi.advanceTimersByTimeAsync(1000);
    expect(task).toHaveBeenCalledTimes(1);
  });

  it('an already-aborted signal never calls the task', async () => {
    const ac = new AbortController();
    ac.abort(new Error('nope'));
    const task = vi.fn();
    await expect(poll(task, { signal: ac.signal })).rejects.toThrow('nope');
    expect(task).not.toHaveBeenCalled();
  });

  it('never overlaps a slow task with the next attempt', async () => {
    let inFlight = 0;
    let max = 0;
    const task = async () => {
      max = Math.max(max, ++inFlight);
      await new Promise((r) => setTimeout(r, 300));
      inFlight--;
      return false;
    };
    const p = poll(task, { intervalMs: 10, until: Boolean, maxAttempts: 3 });
    const assertion = expect(p).rejects.toBeInstanceOf(PollTimeoutError);
    await vi.advanceTimersByTimeAsync(2000);
    await assertion;
    expect(max).toBe(1);
  });
});
