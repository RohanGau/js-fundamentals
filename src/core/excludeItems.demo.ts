import { defineDemo } from '@pg/demo';
import { excludeItems } from './excludeItems.js';

export default defineDemo({
  title: 'excludeItems(items, [{k, v}])',
  cases: [
    {
      label: 'drops items matching any pair',
      run: () =>
        excludeItems(
          [
            { color: 'red', size: 's' },
            { color: 'blue', size: 'm' },
            { color: 'green', size: 's' },
          ],
          [
            { k: 'color', v: 'red' },
            { k: 'size', v: 'm' },
          ]
        ),
    },
  ],
});
