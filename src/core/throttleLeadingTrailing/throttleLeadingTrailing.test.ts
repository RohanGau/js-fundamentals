import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { throttleLeadingTrailing } from './throttleLeadingTrailing.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('throttleLeadingTrailing', () => {
  it('fires on both edges by default, trailing uses the latest args', () => {
    const fn = vi.fn();
    const t = throttleLeadingTrailing(fn, 100);
    t(1);
    t(2);
    t(3);
    expect(fn.mock.calls).toEqual([[1]]);
    vi.advanceTimersByTime(100);
    expect(fn.mock.calls).toEqual([[1], [3]]);
  });

  it('a single call fires once (no duplicate trailing)', () => {
    const fn = vi.fn();
    const t = throttleLeadingTrailing(fn, 100);
    t('a');
    vi.advanceTimersByTime(500);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('leading only drops the rest of the burst', () => {
    const fn = vi.fn();
    const t = throttleLeadingTrailing(fn, 100, { trailing: false });
    t(1);
    t(2);
    vi.advanceTimersByTime(100);
    expect(fn.mock.calls).toEqual([[1]]);
    t(3);
    expect(fn.mock.calls).toEqual([[1], [3]]);
  });

  it('trailing only fires with the last args, even for the first call of a burst', () => {
    const fn = vi.fn();
    const t = throttleLeadingTrailing(fn, 100, { leading: false });
    t(1);
    expect(fn).not.toHaveBeenCalled();
    t(2);
    vi.advanceTimersByTime(100);
    expect(fn.mock.calls).toEqual([[2]]);
  });

  it('keeps executions at least `wait` apart during a sustained burst', () => {
    const times: number[] = [];
    const t = throttleLeadingTrailing(() => times.push(Date.now()), 100);
    for (let i = 0; i < 50; i++) {
      t();
      vi.advanceTimersByTime(10);
    }
    vi.advanceTimersByTime(200);
    for (let i = 1; i < times.length; i++)
      expect(times[i] - times[i - 1]).toBeGreaterThanOrEqual(100);
  });

  it('never runs when both edges are off', () => {
    const fn = vi.fn();
    const t = throttleLeadingTrailing(fn, 100, { leading: false, trailing: false });
    t();
    vi.advanceTimersByTime(300);
    expect(fn).not.toHaveBeenCalled();
  });

  it('cancel drops the pending trailing call and resets the window', () => {
    const fn = vi.fn();
    const t = throttleLeadingTrailing(fn, 100);
    t(1);
    t(2);
    t.cancel();
    vi.advanceTimersByTime(300);
    expect(fn.mock.calls).toEqual([[1]]);
    t(3);
    expect(fn.mock.calls).toEqual([[1], [3]]);
  });

  it('preserves `this` of the last call for the trailing edge', () => {
    const seen: unknown[] = [];
    const t = throttleLeadingTrailing(function (this: unknown) {
      seen.push(this);
    }, 100);
    const a = { t };
    const b = { t };
    a.t();
    b.t();
    vi.advanceTimersByTime(100);
    expect(seen).toEqual([a, b]);
  });
});
