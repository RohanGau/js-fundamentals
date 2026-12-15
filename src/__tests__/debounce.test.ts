import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { debounce } from '../core/debounce/debounce.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('debounce', () => {
  it('collapses a burst into a single trailing call', () => {
    const spy = vi.fn();
    const d = debounce(spy, 100);
    d();
    d();
    d();
    expect(spy).not.toHaveBeenCalled();
    vi.advanceTimersByTime(100);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('restarts the timer on every call', () => {
    const spy = vi.fn();
    const d = debounce(spy, 100);
    d();
    vi.advanceTimersByTime(90);
    d(); // resets the clock
    vi.advanceTimersByTime(90);
    expect(spy).not.toHaveBeenCalled();
    vi.advanceTimersByTime(10);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('invokes with the arguments of the LAST call', () => {
    const spy = vi.fn();
    const d = debounce(spy, 50);
    d('a');
    d('b');
    d('c');
    vi.advanceTimersByTime(50);
    expect(spy).toHaveBeenCalledWith('c');
  });

  it('preserves `this`', () => {
    const seen: unknown[] = [];
    const obj = {
      tag: 'ctx',
      run: debounce(function (this: unknown) {
        seen.push(this);
      }, 10),
    };
    obj.run();
    vi.advanceTimersByTime(10);
    expect(seen[0]).toBe(obj);
  });

  it('fires again for a burst that starts after the window closed', () => {
    const spy = vi.fn();
    const d = debounce(spy, 50);
    d();
    vi.advanceTimersByTime(50);
    d();
    vi.advanceTimersByTime(50);
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('cancels a pending trailing invocation via .cancel() and allows later calls', () => {
    const spy = vi.fn();
    const d = debounce(spy, 100);

    d('stale');
    vi.advanceTimersByTime(50);
    d.cancel();
    vi.advanceTimersByTime(100);

    expect(spy).not.toHaveBeenCalled();

    d('fresh');
    vi.advanceTimersByTime(100);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith('fresh');
  });

  it('defaults wait to 0ms when omitted', () => {
    const spy = vi.fn();
    const d = debounce(spy);

    d('x');
    d('y');
    expect(spy).not.toHaveBeenCalled();
    vi.advanceTimersByTime(0);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith('y');
  });
});
