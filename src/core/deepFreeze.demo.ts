import { defineDemo } from '@pg/demo';
import { deepFreeze } from './deepFreeze.js';

export default defineDemo({
  title: 'Object.freeze (shallow) vs deepFreeze',
  cases: [
    {
      label: 'shallow freeze leaves nested objects mutable',
      run: () => {
        const o = Object.freeze({ address: { city: 'Ghaziabad' } });
        o.address.city = 'Bangalore';
        return o.address.city;
      },
    },
    {
      label: 'deepFreeze blocks nested writes (strict mode throws)',
      throws: true,
      run: () => {
        'use strict';
        const o = deepFreeze({ address: { city: 'Ghaziabad' } }) as { address: { city: string } };
        o.address.city = 'Bangalore';
      },
    },
  ],
});
