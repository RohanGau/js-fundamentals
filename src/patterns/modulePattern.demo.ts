import { defineDemo } from '@pg/demo';
import { createCounter } from './modulePattern.js';

export default defineDemo({
  title: 'Module pattern: private state via closure',
  cases: [
    {
      label: 'state is reachable only through the returned API',
      run: () => {
        const c = createCounter();
        c.increment();
        c.increment();
        c.decrement();
        return { value: c.value(), leaked: 'count' in c };
      },
    },
  ],
});
