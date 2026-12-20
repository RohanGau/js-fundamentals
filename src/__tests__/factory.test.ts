import { describe, expect, it } from 'vitest';
import {
  Button,
  ButtonFactory,
  createComponent,
  DropdownFactory,
  getThemeFactory,
} from '../patterns/factory.js';

describe('factories', () => {
  it('simple factory builds by tag', () => {
    expect(createComponent('button', { label: 'Go' })).toBeInstanceOf(Button);
    expect(createComponent('dropdown', { options: ['a'] }).render()).toBe(
      '<select><option>a</option></select>'
    );
  });
  it('unknown tags (including inherited keys) throw', () => {
    expect(() => createComponent('slider' as never, {} as never)).toThrow('Unknown component type');
    expect(() => createComponent('constructor' as never, {} as never)).toThrow();
  });
  it('factory method subclasses pick the product', () => {
    expect(new ButtonFactory().renderOne()).toContain('<button>');
    expect(new DropdownFactory().renderOne()).toContain('<select>');
  });
  it('abstract factory returns a themed family', () => {
    expect(getThemeFactory('dark').createButton('x').render()).toContain('class="dark"');
    expect(getThemeFactory('light').createButton('x').render()).toContain('class="light"');
    expect(() => getThemeFactory('neon' as never)).toThrow('Unknown theme');
  });
});
