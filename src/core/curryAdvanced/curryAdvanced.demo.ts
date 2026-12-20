import { defineDemo } from '@pg/demo';
import { _, curryUntilEmpty, curryWithPlaceholder, sumChain } from './curryAdvanced.js';

export default defineDemo({
  title: 'curry with placeholder, until-empty curry, sumChain',
  cases: [
    {
      label: 'placeholder: curried(_, "b")("a", "c")',
      run: () =>
        curryWithPlaceholder((a: string, b: string, c: string) => a + b + c)(_, 'b')('a', 'c'),
    },
    {
      label: 'curryUntilEmpty(add)(1, 2)(3)()',
      run: () => curryUntilEmpty((...n: number[]) => n.reduce((a, b) => a + b, 0))(1, 2)(3)(),
    },
    { label: 'sumChain(1)(2)(3)()', run: () => sumChain(1)(2)(3)() },
  ],
});
