// File source for the playground shell. `import.meta.env.DEV` is a build-time constant, so each
// build contains one implementation: the dev file API (fsPlugin.ts) or the static site below.
import learningDocs from 'virtual:learning-docs';
import type { FsEvent, PlaygroundSource } from '@/shell/Playground';

const json = async (r: Response) => {
  const body = (await r.json()) as { error?: string; content?: string; files?: string[] };
  if (!r.ok) throw new Error(body.error ?? r.statusText);
  return body;
};

const dev: PlaygroundSource = {
  storage: 'disk',
  list: async () => ({ files: (await fetch('/__fs/list').then(json)).files ?? [] }),
  read: async (path) =>
    (await fetch(`/__fs/read?path=${encodeURIComponent(path)}`).then(json)).content ?? '',
  write: (path, content) =>
    fetch('/__fs/write', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ path, content }),
    }).then(json),
  watch(onEvent) {
    const hot = import.meta.hot;
    if (!hot) return () => {};
    const fn = (e: FsEvent) => onEvent(e);
    hot.on('pg:fs', fn);
    return () => hot.off('pg:fs', fn);
  },
};

function staticSource(): PlaygroundSource {
  // Deployed site (rohangautam.dev/js/): no server. Files load on demand from the bundle; edits
  // live in this browser's localStorage and never leave it. Visualizer keys only, never loaded.
  const PREFIX = '/src/';
  const strip = <T>(record: Record<string, T>) =>
    Object.fromEntries(Object.entries(record).map(([k, v]) => [k.slice(PREFIX.length), v]));
  const globbed = strip(
    import.meta.glob<string>(['/src/*/*/*.ts', '/src/*/*/*.md'], {
      query: '?raw',
      import: 'default',
    })
  );
  // A Learning release, when the build has one, replaces the `.md` notes (docs/adr/0005).
  const files = learningDocs
    ? {
        ...Object.fromEntries(Object.entries(globbed).filter(([k]) => !k.endsWith('.md'))),
        ...learningDocs,
      }
    : globbed;
  const visualizers = Object.keys(
    strip(import.meta.glob('/src/*/*/*.html', { query: '?raw', import: 'default' }))
  );
  const KEY = 'js-playground:edits:v1';
  const edits = (): Record<string, string> => {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}');
      if (!parsed || typeof parsed !== 'object') return {};
      return Object.fromEntries(
        Object.entries(parsed).filter((e): e is [string, string] => typeof e[1] === 'string')
      );
    } catch {
      return {};
    }
  };
  return {
    storage: 'browser',
    list: async () => ({ files: [...Object.keys(files), ...visualizers].sort() }),
    async read(path) {
      const edited = edits()[path];
      if (edited !== undefined) return edited;
      const load = files[path];
      if (!load) throw new Error('not found');
      return load();
    },
    async write(path, content) {
      if (!files[path] || !path.endsWith('.ts'))
        throw new Error('only topic .ts files can be edited');
      localStorage.setItem(KEY, JSON.stringify({ ...edits(), [path]: content }));
    },
  };
}

export const source: PlaygroundSource = import.meta.env.DEV ? dev : staticSource();
