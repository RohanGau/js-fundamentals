import { defineDemo } from '@pg/demo';
import { compose, pipe } from './compose.js';

const getName = (p: { name: string }) => p.name;
const upper = (s: string) => s.toUpperCase();
const first6 = (s: string) => s.substring(0, 6);
const reverse = (s: string) => s.split('').reverse().join('');

export default defineDemo({
  title: 'pipe (left to right) vs compose (right to left)',
  cases: [
    {
      label: 'same functions, opposite reading order',
      run: () => ({
        pipe: pipe(getName, upper, first6, reverse)({ name: 'RohanKumar' }),
        compose: compose(reverse, first6, upper, getName)({ name: 'RohanKumar' }),
      }),
    },
    {
      label: 'falsy intermediate value does not break the chain',
      run: () =>
        pipe(
          (n: number) => n - 1,
          (n: number) => n + 10
        )(1),
    },
  ],
});
