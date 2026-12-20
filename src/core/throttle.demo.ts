import { defineDemo } from '@pg/demo';
import { throttle } from './throttle.js';

export default defineDemo({
  title: 'throttle(fn, 100) under a 20ms event storm',
  cases: [
    {
      label: 'leading edge fires immediately, then the window blocks',
      note: 'Watch the t= column. A bare call count would hide WHEN each call landed.',
      async run({ log, wait }) {
        const onScroll = throttle((n: number) => log(`      FIRED #${n}`), 100);
        for (let n = 1; n <= 10; n++) {
          log(`call #${n}`);
          onScroll(n);
          await wait(20);
        }
        await wait(150);
      },
    },
    {
      label: 'the trailing call is DROPPED — contrast with debounce',
      note: 'This implementation has no trailing edge, so #2 and #3 are lost permanently.',
      async run({ wait }) {
        const ran: number[] = [];
        const f = throttle((n: number) => ran.push(n), 100);
        f(1);
        f(2);
        f(3);
        await wait(200);
        return { ran, dropped: [2, 3], note: 'lodash would also fire #3 at t=100' };
      },
    },
  ],
});
