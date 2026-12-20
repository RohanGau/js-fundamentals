import { defineDemo } from '@pg/demo';
import { memoize } from './memoize.js';

export default defineDemo({
  cases: [
    {
      label: 'the second call skips the work',
      run: ({ log }) => {
        const slow = memoize((n: number) => {
          log(`      computing ${n}`);
          return n * 2;
        });
        return { first: slow(4), second: slow(4), third: slow(5) };
      },
    },
  ],
});
