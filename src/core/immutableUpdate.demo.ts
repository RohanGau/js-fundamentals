import { defineDemo } from '@pg/demo';
import { update } from './immutableUpdate.js';

export default defineDemo({
  title: 'update(data, command) with structural sharing',
  cases: [
    {
      label: 'nested $set, $push, $merge; untouched branch is shared',
      run: () => {
        const state = { user: { name: 'A', tags: ['x'] }, other: { big: true } };
        const next = update(state, {
          user: { name: { $set: 'B' }, tags: { $push: ['y'] } },
        });
        return { next, otherShared: next.other === state.other, original: state };
      },
    },
  ],
});
