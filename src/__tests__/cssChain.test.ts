import { describe, expect, it } from 'vitest';
import { $ } from '../core/cssChain.js';

describe('$ css chain', () => {
  it('sets a property and returns the same wrapper', () => {
    const el = { style: {} as Record<string, string> };
    const w = $(el);
    expect(w.css('color', 'red')).toBe(w);
    expect(el.style.color).toBe('red');
  });
  it('chains and accepts an object form', () => {
    const el = { style: {} as Record<string, string> };
    $(el).css('color', 'red').css({ margin: '0', padding: '1px' });
    expect(el.style).toEqual({ color: 'red', margin: '0', padding: '1px' });
  });
});
