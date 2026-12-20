import { describe, expect, it } from 'vitest';
import promiseAllDemoDefault, { promiseAllDemo } from './promiseAllDemo.js';

describe('promiseAllDemo', () => {
  it('resolves plain values, resolved promises and delayed promises in input order', async () => {
    await expect(promiseAllDemo()).resolves.toEqual([3, 42, 'foo']);
  });

  it('exports the same function as default', () => {
    expect(promiseAllDemoDefault).toBe(promiseAllDemo);
  });
});
