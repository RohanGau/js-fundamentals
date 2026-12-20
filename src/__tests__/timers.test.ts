import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setIntervalWithTimeout, TimerRegistry } from '../core/timers.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('setIntervalWithTimeout', () => {
  it('fires repeatedly until cleared', () => {
    const spy = vi.fn();
    const stop = setIntervalWithTimeout(spy, 100);
    vi.advanceTimersByTime(350);
    expect(spy).toHaveBeenCalledTimes(3);
    stop();
    vi.advanceTimersByTime(1000);
    expect(spy).toHaveBeenCalledTimes(3);
  });
  it('can be stopped from inside the callback', () => {
    let stop = () => {};
    const spy = vi.fn(() => stop());
    stop = setIntervalWithTimeout(spy, 10);
    vi.advanceTimersByTime(100);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('TimerRegistry', () => {
  it('clearAll cancels pending timers', () => {
    const reg = new TimerRegistry();
    const spy = vi.fn();
    reg.setTimeout(spy, 10);
    reg.setTimeout(spy, 20);
    expect(reg.pending).toBe(2);
    reg.clearAll();
    vi.advanceTimersByTime(100);
    expect(spy).not.toHaveBeenCalled();
    expect(reg.pending).toBe(0);
  });
  it('forgets fired timers', () => {
    const reg = new TimerRegistry();
    reg.setTimeout(() => {}, 10);
    vi.advanceTimersByTime(10);
    expect(reg.pending).toBe(0);
  });
  it('clear removes a single timer', () => {
    const reg = new TimerRegistry();
    const spy = vi.fn();
    const a = reg.setTimeout(spy, 10);
    reg.setTimeout(spy, 10);
    reg.clear(a);
    vi.advanceTimersByTime(10);
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
