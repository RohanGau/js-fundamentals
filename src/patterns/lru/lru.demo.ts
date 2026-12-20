import { defineDemo } from '@pg/demo';
import { LRUCache, LruStorage } from './lru.js';

export default defineDemo({
  title: 'LRU: entry-count cache and byte-budget storage',
  cases: [
    {
      label: 'get refreshes recency; put evicts the oldest',
      run: () => {
        const c = new LRUCache<string, number>(2);
        c.put('a', 1);
        c.put('b', 2);
        c.get('a');
        c.put('c', 3);
        return c.keys();
      },
    },
    {
      label: 'storage: persistent origins survive eviction',
      run: () => {
        const s = new LruStorage(10);
        s.setData('a', 4);
        s.makePersistent('a');
        s.setData('b', 4);
        const ok = s.setData('c', 4);
        return { ok, a: s.getData('a'), b: s.getData('b'), c: s.getData('c'), used: s.usedBytes };
      },
    },
  ],
});
