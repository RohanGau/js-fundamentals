import { defineDemo } from '@pg/demo';
import { partial } from './partial.js';

export default defineDemo({
  title: 'partial(fn, ...preset)',
  cases: [
    {
      label: 'fix the greeting, vary the name',
      run: () => {
        const greet = (g: string, name: string) => `${g} ${name}`;
        const hello = partial(greet, 'Hello');
        return [hello('Rohan'), hello('Rakesh')];
      },
    },
  ],
});
