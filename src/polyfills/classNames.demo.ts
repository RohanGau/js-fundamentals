import { defineDemo } from '@pg/demo';
import { classNames } from './classNames.js';

export default defineDemo({
  title: 'classNames / clsx — build a class string from mixed inputs',
  cases: [
    { label: 'strings and numbers', run: () => classNames('btn', 2, 'primary') },
    {
      label: 'objects toggle by truthiness',
      run: () => classNames('btn', { active: true, disabled: false }),
    },
    { label: 'arrays nest arbitrarily', run: () => classNames(['a', ['b', { c: true }]]) },
    { label: 'functions are invoked lazily', run: () => classNames(() => 'lg', { rounded: true }) },
    {
      label: 'a later falsy value REMOVES an earlier class',
      note: "This is the deterministic-precedence rule — a plain Set-union would keep 'a'.",
      run: () => classNames({ a: true }, { a: false }, 'b'),
    },
    {
      label: 'null, undefined and false are ignored',
      run: () => classNames('a', null, undefined, false, 'b'),
    },
  ],
});
