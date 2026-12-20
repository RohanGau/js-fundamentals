import { describe, expect, it } from 'vitest';
import { createCounter } from '../patterns/modulePattern.js';

describe('module pattern', () => {
  it('increments and decrements', () => {
    const c = createCounter();
    c.increment();
    c.increment();
    expect(c.decrement()).toBe(1);
    expect(c.value()).toBe(1);
  });
  it('keeps count private and instances independent', () => {
    const a = createCounter(5);
    const b = createCounter();
    a.increment();
    expect('count' in a).toBe(false);
    expect(b.value()).toBe(0);
    expect(a.value()).toBe(6);
  });
});
