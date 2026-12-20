import { defineDemo } from '@pg/demo';
import { debounce } from './debounce.js';

export default defineDemo({
  title: 'debounce(fn, 100) — the mirror image of throttle',
  cases: [
    {
      label: 'a burst collapses into ONE call, after the quiet period',
      note: 'Nothing fires while typing continues; the timer restarts on every keystroke.',
      async run({ log, wait }) {
        const search = debounce((q: string) => log(`      SEARCH "${q}"`), 100);
        for (const q of ['r', 'ro', 'roh', 'roha', 'rohan']) {
          log(`keypress "${q}"`);
          search(q);
          await wait(30);
        }
        await wait(200);
      },
    },
    {
      label: 'it runs with the arguments of the LAST call, not the first',
      async run({ wait }) {
        const seen: string[] = [];
        const d = debounce((s: string) => seen.push(s), 50);
        d('a');
        d('b');
        d('c');
        await wait(120);
        return { seen, discarded: ['a', 'b'] };
      },
    },
    {
      label: 'a pause longer than the wait produces two separate calls',
      async run({ log, wait }) {
        const d = debounce(() => log('      FIRED'), 60);
        log('burst 1');
        d();
        await wait(100);
        log('burst 2');
        d();
        await wait(100);
      },
    },
  ],
});
