import { defineDemo } from '@pg/demo';
import { myMap } from './arrayMap.js';

export default defineDemo({
  title: 'myMap — importing this module also installs Array.prototype.myMap',
  cases: [
    { label: 'standalone form', run: () => myMap([1, 2, 3], (x) => x * 3) },
    {
      label: 'prototype form (installed as an import side effect)',
      run: () => [1, 2, 3].myMap((x) => x * 3),
    },
    {
      label: 'holes are skipped, not visited',
      note: 'Native map preserves holes; a naive for-loop would hand the callback undefined.',
      run: () => {
        const sparse = [1, , 3] as unknown as number[]; // holes are the point
        const out = myMap(sparse, (x) => x * 2);
        return { out, 'index 1 is a hole': !(1 in out) };
      },
    },
    {
      label: 'callback receives (value, index, array)',
      run: () => myMap(['a', 'b'], (v, i, arr) => `${i}:${v} of ${arr.length}`),
    },
    {
      label: 'works on an array-like',
      run: () => myMap({ length: 2, 0: 'x', 1: 'y' }, (s) => s.toUpperCase()),
    },
    {
      label: 'a non-function callback throws TypeError',
      throws: true,
      run: () => myMap([1], null as never),
    },
  ],
});
