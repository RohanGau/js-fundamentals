import { defineDemo } from '@pg/demo';
import { Config, singleton } from './singleton.js';

export default defineDemo({
  title: 'Singleton: class and closure',
  cases: [
    {
      label: 'two getInstance() calls share state',
      run: () => {
        Config.reset();
        Config.getInstance().set('name', 'Rohan');
        return {
          same: Config.getInstance() === Config.getInstance(),
          name: Config.getInstance().get('name'),
        };
      },
    },
    {
      label: 'closure singleton creates once',
      run: ({ log }) => {
        const get = singleton(() => {
          log('creating');
          return { id: 1 };
        });
        return get() === get();
      },
    },
  ],
});
