import { defineDemo } from '@pg/demo';
import { memoizeVariadic } from './memoizeVariadic.js';

export default defineDemo({
  title: 'memoizeVariadic(fn, resolver?)',
  cases: [
    {
      label: 'two-argument fn computed once per pair',
      run: ({ log }) => {
        const add = memoizeVariadic((a: number, b: number) => {
          log(`computing ${a}+${b}`);
          return a + b;
        });
        return [add(1, 2), add(1, 2), add(2, 1)];
      },
    },
    {
      label: 'falsy results are cached too',
      run: ({ log }) => {
        const zero = memoizeVariadic(() => {
          log('computing');
          return 0;
        });
        return [zero(), zero()];
      },
    },
  ],
});
