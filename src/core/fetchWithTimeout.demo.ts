import { defineDemo } from '@pg/demo';
import { fetchWithTimeout } from './fetchWithTimeout.js';

// A fake fetch that honours AbortSignal, so the demo needs no network.
const slowFetch =
  (latency: number): typeof fetch =>
  (_url, init) =>
    new Promise((resolve, reject) => {
      const t = setTimeout(() => resolve(new Response('ok')), latency);
      init?.signal?.addEventListener('abort', () => {
        clearTimeout(t);
        reject(new DOMException('Aborted', 'AbortError'));
      });
    });

export default defineDemo({
  title: 'fetchWithTimeout(url, ms)',
  cases: [
    {
      label: 'fast response wins',
      run: async () => (await fetchWithTimeout('/x', 100, {}, slowFetch(20))).text(),
    },
    {
      label: 'slow response is aborted',
      throws: true,
      run: () => fetchWithTimeout('/x', 30, {}, slowFetch(200)),
    },
  ],
});
