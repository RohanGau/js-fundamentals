import { describe, expect, it } from 'vitest';
import { update } from '../core/immutableUpdate.js';

describe('update', () => {
  it('$set replaces', () => expect(update({ a: 1 }, { a: { $set: 2 } })).toEqual({ a: 2 }));
  it('$push appends without mutating', () => {
    const arr = [1];
    expect(update(arr, { $push: [2, 3] })).toEqual([1, 2, 3]);
    expect(arr).toEqual([1]);
  });
  it('$merge shallow merges', () =>
    expect(update({ a: 1 }, { $merge: { b: 2 } })).toEqual({ a: 1, b: 2 }));
  it('$apply maps the current value', () =>
    expect(update(2, { $apply: (n: number) => n * 3 })).toBe(6));
  it('shares untouched branches', () => {
    const s = { a: { x: 1 }, b: { y: 1 } };
    const n = update(s, { a: { x: { $set: 9 } } });
    expect(n.b).toBe(s.b);
    expect(n.a).not.toBe(s.a);
    expect(s.a.x).toBe(1);
  });
  it('updates arrays by index', () => expect(update([1, 2], { 1: { $set: 5 } })).toEqual([1, 5]));
  it('throws on wrong target types', () => {
    expect(() => update({}, { $push: [1] })).toThrow(TypeError);
    expect(() => update([], { $merge: {} })).toThrow(TypeError);
    expect(() => update(1, { a: { $set: 1 } })).toThrow(TypeError);
  });
  it('ignores inherited keys on the command', () => {
    const cmd = Object.create({ $set: 'inherited' });
    expect(() => update(1, cmd)).toThrow(TypeError);
  });
});
