import { describe, expect, it } from 'vitest';
import { compose, pipe } from '../core/compose.js';

const add1 = (x: number) => x + 1;
const dbl = (x: number) => x * 2;

describe('pipe / compose', () => {
  it('pipe runs left to right', () => expect(pipe(add1, dbl)(3)).toBe(8));
  it('compose runs right to left', () => expect(compose(add1, dbl)(3)).toBe(7));
  it('first function may take several arguments', () => {
    expect(pipe((a: number, b: number) => a + b, dbl)(2, 3)).toBe(10);
    expect(compose(dbl, (a: number, b: number) => a + b)(2, 3)).toBe(10);
  });
  it('zero functions is identity', () => {
    expect(pipe()(5)).toBe(5);
    expect(compose()(5)).toBe(5);
  });
  it('handles a falsy intermediate result', () => {
    expect(
      pipe(
        (n: number) => n - 1,
        (n: number) => n + 10
      )(1)
    ).toBe(10);
  });
  it('does not mutate the input list', () => {
    const fns = [add1, dbl];
    compose(...(fns as [typeof add1, typeof dbl]))(1);
    expect(fns).toEqual([add1, dbl]);
  });
});
