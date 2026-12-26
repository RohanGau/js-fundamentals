/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { cpSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fsPlugin } from './playground/fsPlugin.ts';
import { trackerPlugin } from './playground/shell/vite.ts';

const VITEST_UI_PORT = 51204;
const tracker = trackerPlugin({ file: 'docs/TRACKER.md', root: 'src/', track: 'js', done: 'done' });

export default defineConfig(({ command }) => ({
  // Root stays the repo root so the playground can import straight from ../src and so
  // Vite's fs.allow (which resolves to the workspace root) covers both directories.
  plugins: [react(), tailwindcss(), fsPlugin(), tracker],
  resolve: {
    // `@/` is the UI source root in every repo (docs/CONVENTIONS.md, "UI library").
    alias: {
      '@pg': new URL('./playground', import.meta.url).pathname,
      '@': new URL('./playground', import.meta.url).pathname,
    },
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
  // `vite build` (pnpm build) makes the static playground (ADR-0002). dist/ is the tsc output of `pnpm build:lib`.
  // The root stays the repo root: registry.ts globs `/src/**`, which resolves against the root.
  ...(command === 'build' && {
    base: '/js/',
    publicDir: new URL('./playground/public', import.meta.url).pathname,
    plugins: [react(), tailwindcss(), tracker, flattenPlaygroundHtml(), copyVisualizers()],
    build: {
      outDir: new URL('./dist-site', import.meta.url).pathname,
      emptyOutDir: true,
      rollupOptions: { input: new URL('./playground/index.html', import.meta.url).pathname },
    },
  }),
}));

/**
 * Moves playground/index.html to index.html after the bundle is written so the Worker serves it
 * at /js/. Done on disk because Rolldown (Vite 8) ignores bundle-key reassignment in generateBundle.
 */
function flattenPlaygroundHtml(): Plugin {
  return {
    name: 'flatten-playground-html',
    apply: 'build',
    writeBundle(options) {
      const dir = options.dir ?? new URL('./dist-site', import.meta.url).pathname;
      const from = join(dir, 'playground', 'index.html');
      if (!existsSync(from)) throw new Error(`flatten-playground-html: ${from} not found`);
      renameSync(from, join(dir, 'index.html'));
      rmSync(join(dir, 'playground'), { recursive: true, force: true });
    },
  };
}

/**
 * Copies every src/<group>/<name>/visualizer.html to dist-site/<group>/<name>/visualizer.html
 * so topics can ship a standalone, dependency-free page (same idea as DSA's visualizers).
 * lighthouserc.cjs scans dist-site for these pages, so new ones are covered automatically.
 */
function copyVisualizers(): Plugin {
  return {
    name: 'copy-visualizers',
    apply: 'build',
    closeBundle() {
      const src = new URL('./src', import.meta.url).pathname;
      const out = new URL('./dist-site', import.meta.url).pathname;
      for (const group of readdirSync(src, { withFileTypes: true })) {
        if (!group.isDirectory()) continue;
        for (const topic of readdirSync(join(src, group.name), { withFileTypes: true })) {
          const from = join(src, group.name, topic.name, 'visualizer.html');
          if (!topic.isDirectory() || !existsSync(from)) continue;
          const to = join(out, group.name, topic.name);
          mkdirSync(to, { recursive: true });
          cpSync(from, join(to, 'visualizer.html'));
        }
      }
    },
  };
}
