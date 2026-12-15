import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { throttle } from '../core/throttle.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('throttle', () => {
  it('fires on the leading edge, immediately', () => {
    const spy = vi.fn();
    throttle(spy, 100)();
    expect(spy).toHaveBeenCalledTimes(1); // no timer advance needed
  });

  it('drops calls made inside the window', () => {
    const spy = vi.fn();
    const t = throttle(spy, 100);
    t();
    t();
    t();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('has NO trailing call — calls inside the window are lost for good', () => {
    const spy = vi.fn();
    const t = throttle(spy, 100);
    t('first');
    t('dropped');
    t('also dropped');
    vi.advanceTimersByTime(500);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith('first');
  });

  it('allows the next call once the window elapses', () => {
    const spy = vi.fn();
    const t = throttle(spy, 100);
    t();
    vi.advanceTimersByTime(100);
    t();
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('fires at most once per window across a long event storm', () => {
    const spy = vi.fn();
    const t = throttle(spy, 100);
    for (let i = 0; i < 50; i++) {
      t();
      vi.advanceTimersByTime(20);
    } // 1000ms total
    expect(spy).toHaveBeenCalledTimes(10);
  });

  it('preserves `this`', () => {
    const seen: unknown[] = [];
    const obj = {
      run: throttle(function (this: unknown) {
        seen.push(this);
      }, 10),
    };
    obj.run();
    expect(seen[0]).toBe(obj);
  });
});
