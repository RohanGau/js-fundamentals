/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vitest/config';
import react from '@vitejs/plugin-react';

const VITEST_UI_PORT = 51204;

export default defineConfig(({ command }) => ({
  // Root stays the repo root so the playground can import straight from ../src and so
  // Vite's fs.allow (which resolves to the workspace root) covers both directories.
  plugins: [react()],
  resolve: {
    alias: { '@pg': new URL('./playground', import.meta.url).pathname },
  },
  server: {
    port: 3000,
    strictPort: true,
    open: '/playground/index.html',
    proxy: {
      // The ws rule MUST come first -- Vite matches proxy keys in insertion order.
      // Under the proxy the Vitest UI client derives this URL from window.location,
      // so it dials :3000 and we forward the upgrade to the vitest api server.
      '/__vitest_api__': { target: `ws://localhost:${VITEST_UI_PORT}`, ws: true },
      // Prefix match, so this also covers /__vitest__/assets/*. No rewrite: the path must
      // arrive unchanged as /__vitest__/ for the token-injecting middleware to fire.
      '/__vitest__': { target: `http://localhost:${VITEST_UI_PORT}` },
      '/__vitest_attachment__': { target: `http://localhost:${VITEST_UI_PORT}` },
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
  },
  // `vite build` makes the static playground (ADR-0002). dist/ stays the tsc library output.
  // The root stays the repo root: registry.ts globs `/src/**`, which resolves against the root.
  ...(command === 'build' && {
    base: '/js/',
    publicDir: new URL('./playground/public', import.meta.url).pathname,
    plugins: [react(), flattenPlaygroundHtml()],
    build: {
      outDir: new URL('./dist-site', import.meta.url).pathname,
      emptyOutDir: true,
      rollupOptions: { input: new URL('./playground/index.html', import.meta.url).pathname },
    },
  }),
}));

/** Emits playground/index.html as index.html so the Worker serves it at /js/. */
function flattenPlaygroundHtml(): Plugin {
  return {
    name: 'flatten-playground-html',
    enforce: 'post',
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const page = bundle['playground/index.html'];
        if (page) {
          delete bundle['playground/index.html'];
          page.fileName = 'index.html';
          bundle['index.html'] = page;
        }
      },
    },
  };
}
