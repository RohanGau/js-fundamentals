import { describe, expect, it } from 'vitest';
import { deepFreeze } from '../core/deepFreeze.js';

describe('deepFreeze', () => {
  it('freezes nested objects and arrays', () => {
    const o = deepFreeze({ a: { b: [1, { c: 1 }] } });
    expect(Object.isFrozen(o)).toBe(true);
    expect(Object.isFrozen(o.a)).toBe(true);
    expect(Object.isFrozen(o.a.b)).toBe(true);
    expect(Object.isFrozen(o.a.b[1])).toBe(true);
  });
  it('returns the same reference', () => {
    const o = { x: 1 };
    expect(deepFreeze(o)).toBe(o);
  });
  it('tolerates null, primitives and cycles', () => {
    const o: any = { n: null, u: undefined, s: 'x' };
    o.self = o;
    expect(() => deepFreeze(o)).not.toThrow();
    expect(deepFreeze(5)).toBe(5);
    expect(deepFreeze(null)).toBeNull();
  });
  it('freezes symbol keys and does not invoke getters', () => {
    const sym = Symbol('s');
    let calls = 0;
    const o = {
      [sym]: { v: 1 },
      get g() {
        calls++;
        return { z: 1 };
      },
    };
    deepFreeze(o);
    expect(Object.isFrozen(o[sym])).toBe(true);
    expect(calls).toBe(0);
  });
  it('writes to nested values throw in strict mode', () => {
    const o = deepFreeze({ a: { b: 1 } }) as { a: { b: number } };
    expect(() => {
      o.a.b = 2;
    }).toThrow(TypeError);
  });
});
