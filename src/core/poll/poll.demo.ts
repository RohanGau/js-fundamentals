import { defineDemo } from '@pg/demo';
import { poll } from './poll.js';

export default defineDemo({
  title: 'poll(task, { intervalMs, until, maxAttempts, signal })',
  cases: [
    {
      label: 'polls until the job reports done',
      async run({ log }) {
        const job = async (attempt: number) => {
          log(`attempt ${attempt}`);
          return attempt >= 3 ? 'done' : 'pending';
        };
        return poll(job, { intervalMs: 50, until: (s) => s === 'done' });
      },
    },
    {
      label: 'gives up after maxAttempts',
      throws: true,
      async run({ log }) {
        return poll(async (a) => (log(`attempt ${a}`), 'pending'), {
          intervalMs: 20,
          until: (s) => s === 'done',
          maxAttempts: 3,
        });
      },
    },
  ],
});
