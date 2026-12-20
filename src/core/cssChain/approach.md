# Chainable css helper ($ / jQuery style)

This note maps to [`cssChain.ts`](./cssChain.ts). Tests: [`cssChain.test.ts`](./cssChain.test.ts). Runnable cases: [`cssChain.demo.ts`](./cssChain.demo.ts).

## 1. What it is

The method-chaining (fluent interface) pattern, as used by jQuery. `css` has two overloads: a property and a value, or an object of styles.

## 2. 30-second interview pitch

> A fluent interface: every mutator returns the same wrapper object, so calls chain. `$(el).css('color', 'red').css({ fontSize: '12px' })`. The wrapper closes over the element and returns itself, so even a detached method keeps working.

## 3. Runtime mechanics

- `$` creates an `api` object whose `css` method writes to `el.style` and returns `api`. The object is returned, not `this`, so `const { css } = $(el)` still chains.
- The object form uses `Object.assign(el.style, styles)`, which sets many properties in one call.
- Style names are written as given (`fontSize`, not `font-size`) because they go through the JS property, not `setProperty`.

## 4. TypeScript choices

- `StyleTarget` is a structural type (`{ style: Record<string, any> }`), so tests can pass a plain object instead of a real DOM node.
- `CssChain` declares both overloads so callers get the right arguments for each call shape.
- `any` on style values is a shortcut. `CSSStyleDeclaration` or `Partial<CSSStyleDeclaration>` would be stricter.

## 5. Complexity

- Time: O(1) per property set, O(k) for k properties in the object form. Space: O(1).

## 6. Pitfalls

- Returning `this` breaks when the method is detached; returning the closed-over object does not.
- Using `font-size` with bracket assignment does not work on `style`; use `fontSize` or `setProperty`.
- The original did not parse (stray `.`); chaining bugs are often a missing `return`.

## 7. Follow-up questions

- How would you add a `get` that ends the chain? (Return the value, not the wrapper.)
- How would you support many elements, like `$('.a')`? (Store an array and loop in each method.)
- Fluent interface versus builder: when is each right? How would you make the chain immutable?
