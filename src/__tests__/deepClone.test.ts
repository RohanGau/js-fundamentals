import { describe, expect, it } from 'vitest';
import { deepClone } from '../core/deepClone.js';

describe('deepClone', () => {
  it('returns primitives unchanged', () => {
    expect(deepClone(42)).toBe(42);
    expect(deepClone('s')).toBe('s');
    expect(deepClone(null)).toBe(null);
    expect(deepClone(undefined)).toBe(undefined);
  });

  it('breaks shared references at every level', () => {
    const src = { a: { b: { c: 1 } } };
    const out = deepClone(src);
    out.a.b.c = 99;
    expect(src.a.b.c).toBe(1);
    expect(out.a).not.toBe(src.a);
    expect(out.a.b).not.toBe(src.a.b);
  });

  it('clones arrays deeply', () => {
    const src = [{ x: 1 }, [2, [3]]];
    const out = deepClone(src);
    expect(out).toEqual(src);
    expect(out[0]).not.toBe(src[0]);
  });

  // The WeakMap cache is the whole point of the "hard" version.
  it('survives a circular object reference', () => {
    const a: Record<string, unknown> = { name: 'root' };
    a.self = a;
    const out = deepClone(a);
    expect(out.name).toBe('root');
    expect(out.self).toBe(out); // points at the CLONE, not the original
    expect(out.self).not.toBe(a);
  });

  it('preserves shared (diamond) references as shared', () => {
    const shared = { n: 1 };
    const out = deepClone({ left: shared, right: shared });
    expect(out.left).toBe(out.right);
    expect(out.left).not.toBe(shared);
  });

  it('preserves the prototype chain', () => {
    class Animal {
      constructor(public name: string) {}
      speak() {
        return `${this.name} roars`;
      }
    }
    const out = deepClone(new Animal('rex'));
    expect(out).toBeInstanceOf(Animal);
    expect(out.speak()).toBe('rex roars');
  });

  it('copies Symbol keys', () => {
    const ID = Symbol('id');
    const out = deepClone({ [ID]: 42, name: 'x' });
    expect(out[ID]).toBe(42);
  });

  it('re-attaches accessors as accessors, not as snapshot values', () => {
    const src = {
      _x: 2,
      get double() {
        return this._x * 2;
      },
      set double(v: number) {
        this._x = v / 2;
      },
    };
    const out = deepClone(src);
    const desc = Object.getOwnPropertyDescriptor(out, 'double')!;
    expect(typeof desc.get).toBe('function');
    expect(typeof desc.set).toBe('function');
    out._x = 10;
    expect(out.double).toBe(20); // getter still live
  });

  it('clones Date and RegExp by value', () => {
    const d = new Date(0);
    const outD = deepClone(d);
    expect(outD).toEqual(d);
    expect(outD).not.toBe(d);

    const r = /ab+c/gi;
    const outR = deepClone(r);
    expect(outR.source).toBe(r.source);
    expect(outR.flags).toBe(r.flags);
    expect(outR).not.toBe(r);
  });

  it('returns functions by reference (not cloned)', () => {
    const fn = () => 1;
    expect(deepClone({ fn }).fn).toBe(fn);
  });
});
