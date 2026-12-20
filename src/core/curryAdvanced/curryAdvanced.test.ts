import { describe, expect, it } from 'vitest';
import { _, curryUntilEmpty, curryWithPlaceholder, sumChain } from './curryAdvanced.js';

const abc = (a: string, b: string, c: string) => `${a}${b}${c}`;

describe('curryWithPlaceholder', () => {
  it('behaves like curry without placeholders', () => {
    const c = curryWithPlaceholder(abc);
    expect(c('a')('b')('c')).toBe('abc');
    expect(c('a', 'b')('c')).toBe('abc');
    expect(c('a', 'b', 'c')).toBe('abc');
  });

  it('skips placeholders and fills them later, left to right', () => {
    const c = curryWithPlaceholder(abc);
    expect(c(_, 'b')('a', 'c')).toBe('abc');
    expect(c(_, _, 'c')('a')('b')).toBe('abc');
    expect(c(_, 'b', _)('a', 'c')).toBe('abc');
    expect(c(_, 'b')(_, 'c')('a')).toBe('abc');
  });

  it('does not mutate earlier stages', () => {
    const c = curryWithPlaceholder(abc);
    const stage = c(_, 'b');
    expect(stage('x', 'y')).toBe('xby');
    expect(stage('p', 'q')).toBe('pbq');
  });

  it('works for arities beyond 3', () => {
    const sum5 = (a: number, b: number, c: number, d: number, e: number) => a + b + c + d + e;
    expect(curryWithPlaceholder(sum5)(_, _, _, _, 5)(1)(2)(3)(4)).toBe(15);
  });
});

describe('curryUntilEmpty', () => {
  const add = (...n: number[]) => n.reduce((a, b) => a + b, 0);
  it('collects until an empty call', () => {
    expect(curryUntilEmpty(add)(1, 2)(3, 5)(5)()).toBe(16);
  });
  it('an immediate empty call runs fn with no args', () => {
    expect(curryUntilEmpty(add)()).toBe(0);
  });
  it('branches are independent', () => {
    const base = curryUntilEmpty(add)(10);
    expect(base(1)()).toBe(11);
    expect(base(2)()).toBe(12);
  });
});

describe('sumChain', () => {
  it('sums across calls and returns on empty call', () => {
    expect(sumChain(1)(2)(3)()).toBe(6);
    expect(sumChain(1, 2)(3, 4)()).toBe(10);
    expect(sumChain()()).toBe(0);
  });
  it('keeps going through zero (falsy) values', () => {
    expect(sumChain(10)(0)(5)()).toBe(15);
  });
  it('is reusable', () => {
    const s = sumChain(1);
    expect(s(1)()).toBe(2);
    expect(s(5)()).toBe(6);
  });
});
