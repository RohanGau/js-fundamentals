import { defineDemo } from '@pg/demo';
import { EventEmitter } from './EventEmitter.js';

export default defineDemo({
  title: 'EventEmitter subscribe / emit / release',
  cases: [
    {
      label: 'release stops delivery; once fires a single time',
      run: ({ log }) => {
        const bus = new EventEmitter<{ modify: [string] }>();
        const sub = bus.subscribe('modify', (link) => log(`Modified: ${link}`));
        bus.once('modify', (link) => log(`once: ${link}`));
        bus.emit('modify', 'a@x.com');
        sub.release();
        bus.emit('modify', 'b@x.com');
        return { listeners: bus.listenerCount('modify') };
      },
    },
  ],
});
