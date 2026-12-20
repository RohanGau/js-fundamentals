import { describe, expect, it } from 'vitest';
import { myMap } from '../polyfills/arrayMap.js';
import '../polyfills/arrayMap.js';

describe('myMap', () => {
  it('doubles numbers', () => {
    expect([1, 2, 3].myMap((x) => x * 2)).toEqual([2, 4, 6]);
  });

  it('works standalone on an array-like', () => {
    expect(myMap({ length: 2, 0: 'a', 1: 'b' }, (s) => s.toUpperCase())).toEqual(['A', 'B']);
  });

  it('preserves holes instead of visiting them', () => {
    const sparse = [1, , 3] as unknown as number[]; // the hole is the point of the test
    const out = myMap(sparse, (x) => x * 2);
    expect(1 in out).toBe(false);
    expect(out[0]).toBe(2);
    expect(out[2]).toBe(6);
  });

  it('passes index and the source array to the callback', () => {
    const seen: Array<[number, number]> = [];
    myMap([10, 20], (v, i) => (seen.push([v, i]), v));
    expect(seen).toEqual([
      [10, 0],
      [20, 1],
    ]);
  });

  it('honours thisArg', () => {
    const out = myMap(
      [1],
      function (this: { k: number }, x) {
        return x + this.k;
      },
      { k: 5 }
    );
    expect(out).toEqual([6]);
  });

  it('throws TypeError on a non-function callback', () => {
    expect(() => myMap([1], null as never)).toThrow(TypeError);
  });
});
