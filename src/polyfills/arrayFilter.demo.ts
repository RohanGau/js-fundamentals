import { defineDemo } from '@pg/demo';
import { myFilter } from './arrayFilter.js';

export default defineDemo({
  cases: [
    { label: 'keep evens', run: () => [1, 2, 3, 4, 5].myFilter((x) => x % 2 === 0) },
    { label: 'holes are skipped entirely', run: () => myFilter([1, , 3], () => true) },
    {
      label: 'the source array is never mutated',
      run: () => {
        const src = [1, 2, 3];
        const out = myFilter(src, (x) => x > 1);
        return { src, out, 'same reference': (out as unknown) === (src as unknown) };
      },
    },
    {
      label: 'thisArg is honoured',
      run: () =>
        myFilter(
          [1, 5, 9],
          function (this: { min: number }, x) {
            return x > this.min;
          },
          { min: 3 }
        ),
    },
    {
      label: 'a non-function callback throws TypeError',
      throws: true,
      run: () => myFilter([1], null as never),
    },
  ],
});
