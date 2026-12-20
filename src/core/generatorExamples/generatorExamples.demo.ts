import { defineDemo } from '@pg/demo';
import {
  customIterable,
  generator,
  generatorWithDelegate,
  idMaker,
  yieldAndReturn,
} from './generatorExamples.js';

export default defineDemo({
  cases: [
    { label: 'generator(5) — spread to exhaustion', run: () => [...generator(5)] },
    {
      label: 'idMaker is INFINITE — pull it, never spread it',
      note: '[...idMaker(10)] would hang the tab forever. Call .next() a bounded number of times.',
      run: () => {
        const g = idMaker(10);
        return { pulled: [g.next().value, g.next().value, g.next().value], done: g.next().done };
      },
    },
    {
      label: 'yield* delegates inline — note the flat sequence',
      run: () => [...generatorWithDelegate(1)],
    },
    {
      label: 'a returned value is invisible to spread',
      note: 'Only .next() surfaces it, paired with done: true.',
      run: () => {
        const g = yieldAndReturn();
        return { spread: [...yieldAndReturn()], viaNext: [g.next(), g.next()] };
      },
    },
    { label: 'a custom Symbol.iterator makes any object iterable', run: () => [...customIterable] },
    {
      label: 'generators are lazy — nothing runs until the first next()',
      run: ({ log }) => {
        function* noisy() {
          log('      generator body started');
          yield 1;
        }
        log('created (body has NOT run)');
        const g = noisy();
        log('calling next()');
        g.next();
      },
    },
  ],
});
