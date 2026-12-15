import { defineDemo } from '@pg/demo';
import { promiseAll } from './promiseAll.js';

export default defineDemo({
  cases: [
    {
      label: 'results keep INPUT order, even though the slow one settles last',
      async run({ log, wait }) {
        const slow = wait(60).then(() => (log('      slow settled'), 'first'));
        const fast = wait(10).then(() => (log('      fast settled'), 'second'));
        const out = await promiseAll([slow, fast]);
        return out;
      },
    },
    {
      label: 'non-promise values pass straight through',
      run: () => promiseAll([Promise.resolve(1), 2, 3]),
    },
    { label: 'an empty iterable resolves immediately', run: () => promiseAll([]) },
    {
      label: 'rejects as soon as any input rejects (short-circuit)',
      throws: true,
      async run({ wait }) {
        return promiseAll([wait(100).then(() => 'never used'), Promise.reject(new Error('boom'))]);
      },
    },
  ],
});
