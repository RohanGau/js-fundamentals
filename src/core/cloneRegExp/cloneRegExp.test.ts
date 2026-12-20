import { describe, expect, it } from 'vitest';
import { cloneRegExp } from './cloneRegExp.js';

describe('cloneRegExp', () => {
  it('copies source and flags into a new instance', () => {
    const re = /ab+c/i;
    const copy = cloneRegExp(re);
    expect(copy).not.toBe(re);
    expect(copy.source).toBe(re.source);
    expect(copy.flags).toBe('i');
  });

  it('adds flags without duplicating, in canonical order', () => {
    expect(cloneRegExp(/a/i, 'g').flags).toBe('gi');
    expect(cloneRegExp(/a/gi, 'gm').flags).toBe('gim');
    expect(cloneRegExp(/a/y, 'dg').flags).toBe('dgy');
  });

  it('resets lastIndex and does not share state with the original', () => {
    const re = /a/g;
    re.test('aaa');
    expect(re.lastIndex).toBe(1);
    const copy = cloneRegExp(re);
    expect(copy.lastIndex).toBe(0);
    copy.test('aaa');
    expect(re.lastIndex).toBe(1);
  });

  it('keeps escaped and special sources intact', () => {
    expect(cloneRegExp(/\d+\/(x|y)/).source).toBe('\\d+\\/(x|y)');
  });

  it('throws on an unknown flag', () => {
    expect(() => cloneRegExp(/a/, 'z')).toThrow(SyntaxError);
  });
});
