import { describe, expect, it, vi } from 'vitest';
import { EventEmitter } from '../patterns/EventEmitter.js';

describe('EventEmitter', () => {
  it('delivers args to every listener in order', () => {
    const e = new EventEmitter();
    const order: string[] = [];
    e.subscribe('a', (x) => order.push(`1:${x}`));
    e.subscribe('a', (x) => order.push(`2:${x}`));
    expect(e.emit('a', 'v')).toBe(true);
    expect(order).toEqual(['1:v', '2:v']);
  });
  it('emit on unknown event returns false and does not throw', () => {
    expect(new EventEmitter().emit('nope')).toBe(false);
  });
  it('release stops delivery, is idempotent, and removes empty buckets', () => {
    const e = new EventEmitter();
    const spy = vi.fn();
    const s = e.subscribe('a', spy);
    s.release();
    s.release();
    e.emit('a');
    expect(spy).not.toHaveBeenCalled();
    expect(e.listenerCount('a')).toBe(0);
  });
  it('same callback subscribed twice releases independently', () => {
    const e = new EventEmitter();
    const spy = vi.fn();
    const s1 = e.subscribe('a', spy);
    e.subscribe('a', spy);
    s1.release();
    e.emit('a');
    expect(spy).toHaveBeenCalledTimes(1);
  });
  it('releasing inside a listener does not skip the next one', () => {
    const e = new EventEmitter();
    const spy = vi.fn();
    const s = e.subscribe('a', () => s.release());
    e.subscribe('a', spy);
    e.emit('a');
    expect(spy).toHaveBeenCalledTimes(1);
  });
  it('once fires a single time', () => {
    const e = new EventEmitter();
    const spy = vi.fn();
    e.once('a', spy);
    e.emit('a', 1);
    e.emit('a', 2);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(1);
  });
});
