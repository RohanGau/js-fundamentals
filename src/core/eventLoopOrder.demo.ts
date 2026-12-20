import { defineDemo } from '@pg/demo';
import { scenarios } from './eventLoopOrder.js';

export default defineDemo({
  title: 'Event loop: sync, then microtasks, then one macrotask',
  cases: Object.entries(scenarios).map(([label, scenario]) => ({
    label,
    note: 'Predict the order before you read it.',
    run: () => scenario(),
  })),
});
