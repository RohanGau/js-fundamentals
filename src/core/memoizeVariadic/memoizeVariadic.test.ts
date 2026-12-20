import { describe, expect, it, vi } from 'vitest';
import { memoizeVariadic } from './memoizeVariadic.js';

describe('memoizeVariadic', () => {
  it('caches per full argument list', () => {
    const spy = vi.fn((a: number, b: number) => a + b);
    const m = memoizeVariadic(spy);
    expect([m(1, 2), m(1, 2), m(2, 1), m(1, 2)]).toEqual([3, 3, 3, 3]);
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('does not confuse different arities or prefixes', () => {
    const spy = vi.fn((...n: number[]) => n.length);
    const m = memoizeVariadic(spy);
    expect([m(1), m(1, 2), m(1), m()]).toEqual([1, 2, 1, 0]);
    expect(spy).toHaveBeenCalledTimes(3);
  });

  it('caches falsy results (original re-ran fn for 0)', () => {
    for (const v of [0, '', false, null, undefined]) {
      const spy = vi.fn(() => v);
      const m = memoizeVariadic(spy);
      m();
      m();
      expect(spy).toHaveBeenCalledTimes(1);
    }
  });

  it('treats 1 and "1" as different, and objects by identity', () => {
    const spy = vi.fn((x: unknown) => x);
    const m = memoizeVariadic(spy);
    const o = { a: 1 };
    m(1);
    m('1');
    m(o);
    m(o);
    m({ a: 1 });
    expect(spy).toHaveBeenCalledTimes(4);
  });

  it('handles undefined args and cyclic objects', () => {
    const spy = vi.fn((..._a: unknown[]) => 1);
    const m = memoizeVariadic(spy);
    const cyc: Record<string, unknown> = {};
    cyc.self = cyc;
    m(undefined);
    m();
    m(cyc);
    m(cyc);
    expect(spy).toHaveBeenCalledTimes(3);
  });

  it('supports a resolver for the key', () => {
    const spy = vi.fn((o: { id: number }) => o.id * 2);
    const m = memoizeVariadic(spy, (o) => o.id);
    expect([m({ id: 2 }), m({ id: 2 })]).toEqual([4, 4]);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('forwards this and does not cache a throw', () => {
    let fail = true;
    const m = memoizeVariadic(function (this: { k: number }, x: number) {
      if (fail) throw new Error('x');
      return this.k + x;
    });
    const ctx = { k: 10, m };
    expect(() => ctx.m(1)).toThrow();
    fail = false;
    expect(ctx.m(1)).toBe(11);
  });

  it('clear() empties the cache', () => {
    const spy = vi.fn((n: number) => n);
    const m = memoizeVariadic(spy);
    m(1);
    m.clear();
    m(1);
    expect(spy).toHaveBeenCalledTimes(2);
  });
});
