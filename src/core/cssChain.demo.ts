import { defineDemo } from '@pg/demo';
import { $ } from './cssChain.js';

export default defineDemo({
  title: '$(el).css(...).css(...) fluent chaining',
  cases: [
    {
      label: 'chain on a plain object standing in for an element',
      run: () => {
        const el = { style: {} as Record<string, string> };
        $(el).css('color', 'red').css({ fontSize: '12px', margin: '0' });
        return el.style;
      },
    },
  ],
});
