import { describe, expect, it } from 'vitest';
import { excludeItems } from '../core/excludeItems.js';

const items = [
  { color: 'red', size: 's' },
  { color: 'blue', size: 'm' },
  { color: 'green', size: 's' },
];

describe('excludeItems', () => {
  it('drops items matching any pair', () => {
    expect(
      excludeItems(items, [
        { k: 'color', v: 'red' },
        { k: 'size', v: 'm' },
      ])
    ).toEqual([{ color: 'green', size: 's' }]);
  });
  it('returns a copy when excludes is empty', () => {
    const out = excludeItems(items, []);
    expect(out).toEqual(items);
    expect(out).not.toBe(items);
  });
  it('ignores keys the item does not have', () => {
    expect(excludeItems(items, [{ k: 'weight', v: 1 }])).toHaveLength(3);
  });
  it('matches NaN and objects by SameValueZero', () => {
    const o = {};
    expect(
      excludeItems(
        [{ a: NaN }, { a: o }, { a: {} }],
        [
          { k: 'a', v: NaN },
          { k: 'a', v: o },
        ]
      )
    ).toEqual([{ a: {} }]);
  });
  it('does not mutate the input', () => {
    excludeItems(items, [{ k: 'color', v: 'red' }]);
    expect(items).toHaveLength(3);
  });
});
