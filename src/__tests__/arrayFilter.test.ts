import { describe, expect, it } from 'vitest';
import { myFilter } from '../polyfills/arrayFilter.js';
import '../polyfills/arrayFilter.js';

describe('myFilter', () => {
  it('keeps even numbers', () => {
    expect([1, 2, 3, 4].myFilter((x) => x % 2 === 0)).toEqual([2, 4]);
  });

  it('skips holes', () => {
    expect(myFilter([1, , 3], () => true)).toEqual([1, 3]);
  });

  it('returns a new array, leaving the source untouched', () => {
    const src = [1, 2, 3];
    expect(myFilter(src, (x) => x > 1)).not.toBe(src);
    expect(src).toEqual([1, 2, 3]);
  });

  it('honours thisArg', () => {
    const out = myFilter(
      [1, 5],
      function (this: { min: number }, x) {
        return x > this.min;
      },
      { min: 3 }
    );
    expect(out).toEqual([5]);
  });

  it('throws TypeError on a non-function callback', () => {
    expect(() => myFilter([1], null as never)).toThrow(TypeError);
  });
});
