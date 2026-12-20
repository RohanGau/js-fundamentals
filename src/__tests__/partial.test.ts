import { describe, expect, it } from 'vitest';
import { partial } from '../core/partial.js';

const sum = (x: number, y: number, z: number) => x + y + z;

describe('partial', () => {
  it('pre-fills leading arguments', () => expect(partial(sum, 2, 3)(4)).toBe(9));
  it('works with no preset', () => expect(partial(sum)(1, 2, 3)).toBe(6));
  it('is reusable', () => {
    const p = partial((g: string, n: string) => `${g} ${n}`, 'Hi');
    expect([p('a'), p('b')]).toEqual(['Hi a', 'Hi b']);
  });
  it('forwards this', () => {
    const o = {
      k: 10,
      f: partial(function (this: { k: number }, a: number, b: number) {
        return this.k + a + b;
      }, 1),
    };
    expect(o.f(2)).toBe(13);
  });
});
