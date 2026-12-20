import { describe, expect, it } from 'vitest';
import { LRUCache, LruStorage } from '../patterns/lru.js';

describe('LRUCache', () => {
  it('evicts the least recently used', () => {
    const c = new LRUCache<string, number>(2);
    c.put('a', 1);
    c.put('b', 2);
    c.get('a');
    c.put('c', 3);
    expect(c.keys()).toEqual(['a', 'c']);
    expect(c.get('b')).toBeUndefined();
  });
  it('put on existing key updates value and recency without growing', () => {
    const c = new LRUCache<string, number>(2);
    c.put('a', 1);
    c.put('b', 2);
    c.put('a', 9);
    expect(c.size).toBe(2);
    expect(c.keys()).toEqual(['b', 'a']);
    expect(c.get('a')).toBe(9);
  });
  it('has() does not refresh recency', () => {
    const c = new LRUCache<string, number>(2);
    c.put('a', 1);
    c.put('b', 2);
    c.has('a');
    c.put('c', 3);
    expect(c.has('a')).toBe(false);
  });
  it('stores falsy values', () => {
    const c = new LRUCache<string, number>(1);
    c.put('z', 0);
    expect(c.get('z')).toBe(0);
  });
  it('rejects bad capacity', () => {
    expect(() => new LRUCache(0)).toThrow(RangeError);
  });
});

describe('LruStorage', () => {
  it('evicts LRU origins until the new one fits', () => {
    const s = new LruStorage(10);
    s.setData('a', 4);
    s.setData('b', 4);
    s.getData('a');
    expect(s.setData('c', 4)).toBe(true);
    expect(s.getData('b')).toBeUndefined();
    expect(s.getData('a')).toEqual({ size: 4 });
    expect(s.usedBytes).toBe(8);
  });
  it('never evicts persistent origins and fails atomically', () => {
    const s = new LruStorage(10);
    s.setData('a', 6);
    s.makePersistent('a');
    s.setData('b', 3);
    expect(s.setData('c', 6)).toBe(false);
    expect(s.getData('b')).toEqual({ size: 3 }); // untouched by the failed attempt
    expect(s.usedBytes).toBe(9);
  });
  it('rejects entries bigger than capacity', () => {
    expect(new LruStorage(5).setData('a', 6)).toBe(false);
  });
  it('growing an existing entry accounts for the delta and evicts others', () => {
    const s = new LruStorage(10);
    s.setData('a', 3);
    s.setData('b', 3);
    expect(s.setData('a', 8)).toBe(true);
    expect(s.getData('b')).toBeUndefined();
    expect(s.usedBytes).toBe(8);
  });
  it('shrinking an existing entry frees bytes', () => {
    const s = new LruStorage(10);
    s.setData('a', 8);
    s.setData('a', 2);
    expect(s.usedBytes).toBe(2);
  });
  it('clearData frees bytes and un-pins', () => {
    const s = new LruStorage(10);
    s.setData('a', 5);
    s.makePersistent('a');
    s.clearData('a');
    expect(s.usedBytes).toBe(0);
    s.setData('a', 5);
    s.setData('b', 6);
    expect(s.getData('a')).toBeUndefined();
  });
});
