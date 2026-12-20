import { defineDemo } from '@pg/demo';
import { cloneRegExp } from './cloneRegExp.js';

export default defineDemo({
  title: 'cloneRegExp(re, extraFlags)',
  cases: [
    { label: '/ab+c/i plus g', run: () => String(cloneRegExp(/ab+c/i, 'g')) },
    {
      label: 'a shared /g regex alternates; a fresh clone does not',
      run: () => {
        const shared = /a/g;
        const sharedResults = [shared.test('a'), shared.test('a')];
        const fresh = [cloneRegExp(shared).test('a'), cloneRegExp(shared).test('a')];
        return { sharedResults, fresh };
      },
    },
  ],
});
