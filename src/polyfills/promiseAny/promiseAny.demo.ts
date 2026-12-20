import { defineDemo } from '@pg/demo';
import { promiseAny } from './promiseAny.js';

export default defineDemo({
  cases: [
    {
      label: 'the first FULFILMENT wins; earlier rejections are ignored',
      async run({ wait }) {
        return promiseAny([
          Promise.reject(new Error('fast fail')),
          wait(40).then(() => 'slow success'),
        ]);
      },
    },
    {
      label: 'all reject -> AggregateError carrying every error, in input order',
      throws: true,
      run: () => promiseAny([Promise.reject('x'), Promise.reject('y')]),
    },
    { label: 'an empty iterable rejects immediately', throws: true, run: () => promiseAny([]) },
  ],
});
