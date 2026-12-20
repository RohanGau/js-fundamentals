import { defineDemo } from '@pg/demo';
import { setIntervalWithTimeout, TimerRegistry } from './timers.js';

export default defineDemo({
  title: 'setInterval via setTimeout, and clearAll',
  cases: [
    {
      label: 'ticks every 50ms, stops after 3',
      async run({ log, wait }) {
        let n = 0;
        const stop = setIntervalWithTimeout(() => log(`tick ${++n}`), 50);
        await wait(175);
        stop();
        await wait(100);
        return { ticks: n };
      },
    },
    {
      label: 'clearAll cancels every pending timer',
      async run({ log, wait }) {
        const reg = new TimerRegistry();
        reg.setTimeout(() => log('never'), 50);
        reg.setTimeout(() => log('never'), 80);
        const before = reg.pending;
        reg.clearAll();
        await wait(120);
        return { before, after: reg.pending };
      },
    },
  ],
});
