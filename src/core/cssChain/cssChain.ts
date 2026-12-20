/**
 * CHAINABLE CSS HELPER ($ / jQuery style)
 *
 * Problem: `$(el).css('color', 'red').css('fontSize', '12px')`. Each method returns the wrapper
 * so calls chain. This is the "fluent interface" / method-chaining pattern.
 *
 * Invariant: every mutator returns `this` (the same wrapper), never a new object.
 *
 * Original bug fixed: `chaining.js` did not parse (a stray `.` after the method body).
 */

export interface StyleTarget {
  style: Record<string, any>;
}

export interface CssChain {
  css(property: string, value: string): CssChain;
  css(styles: Record<string, string>): CssChain;
}

export function $(el: StyleTarget): CssChain {
  const api: CssChain = {
    css(property: string | Record<string, string>, value?: string) {
      if (typeof property === 'string') el.style[property] = value;
      else Object.assign(el.style, property);
      return api; // returning the closed-over object, so it also works when css is detached
    },
  };
  return api;
}

export default $;
