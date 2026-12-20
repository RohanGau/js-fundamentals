import { defineDemo } from '@pg/demo';
import { retry } from './retry.js';

export default defineDemo({
  title: 'retry(fn, { retries, delayMs, backoff })',
  cases: [
    {
      label: 'fails twice, succeeds on the third attempt',
      async run({ log }) {
        let calls = 0;
        const flaky = async () => {
          log(`attempt ${++calls}`);
          if (calls < 3) throw new Error('boom');
          return 'ok';
        };
        return retry(flaky, { retries: 3, delayMs: 50 });
      },
    },
    {
      label: 'exponential backoff, then gives up with the last error',
      throws: true,
      async run({ log }) {
        return retry(
          async () => {
            log('try');
            throw new Error('always fails');
          },
          { retries: 2, delayMs: 20, backoff: 2 }
        );
      },
    },
  ],
});
