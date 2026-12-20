import { defineDemo } from '@pg/demo';
import { myReduce } from './arrayReduce.js';

export default defineDemo({
  cases: [
    { label: 'sum with an initial value', run: () => [1, 2, 3].myReduce((acc, x) => acc + x, 0) },
    {
      label: 'no initial value — the first element seeds the accumulator',
      note: 'Note the callback runs one fewer time.',
      run: () => myReduce<number, number>([1, 2, 3], (acc, x) => acc + x),
    },
    {
      label: 'holes are skipped when seeding',
      run: () => myReduce<number, number>([, 2, 3] as unknown as number[], (acc, x) => acc + x),
    },
    {
      label: 'reduce can build any shape, not just a number',
      run: () =>
        myReduce<string, Record<string, number>>(
          ['a', 'b', 'a'],
          (acc, w) => ({ ...acc, [w]: (acc[w] ?? 0) + 1 }),
          {}
        ),
    },
    {
      label: 'empty array with no initial value throws',
      throws: true,
      run: () => myReduce<number, number>([], (a, b) => a + b),
    },
  ],
});
