import { defineDemo } from '@pg/demo';
import { throttleLeadingTrailing } from './throttleLeadingTrailing.js';

export default defineDemo({
  title: 'throttleLeadingTrailing(fn, wait, { leading, trailing })',
  cases: [
    {
      label: 'burst of 5 calls: leading + trailing with the last args',
      async run({ log, wait }) {
        const t = throttleLeadingTrailing((n: number) => log(`ran with ${n}`), 100);
        for (let i = 1; i <= 5; i++) t(i);
        await wait(150);
        return 'leading ran with 1, trailing ran with 5';
      },
    },
    {
      label: 'trailing only',
      async run({ log, wait }) {
        const t = throttleLeadingTrailing((n: number) => log(`ran with ${n}`), 100, {
          leading: false,
        });
        t(1);
        t(2);
        await wait(150);
        return 'only the last call ran';
      },
    },
  ],
});
