/// <reference types="node" />
// Dev server only: file API for the playground shell (docs/adr/0004). Lists, reads and saves
// topic files under src/<group>/<name>/. Same routes and guards as the DSA playground.
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage } from 'node:http';
import type { Plugin } from 'vite';

const SEG = '[A-Za-z0-9][\\w-]*';
/** Editable topic file, relative to src/: `<group>/<name>/<file>.ts`. */
export const FILE_RE = new RegExp(`^${SEG}/${SEG}/[\\w.-]+\\.ts$`);
/** Read-only notes and listed visualizer pages. */
export const DOC_RE = new RegExp(`^${SEG}/${SEG}/[\\w.-]+\\.md$`);
export const VISUALIZER_RE = new RegExp(`^${SEG}/${SEG}/[\\w.-]+\\.html$`);

function list(root: string): { files: string[] } {
  const files: string[] = [];
  for (const group of fs.readdirSync(root, { withFileTypes: true })) {
    if (!group.isDirectory()) continue;
    for (const topic of fs.readdirSync(path.join(root, group.name), { withFileTypes: true })) {
      if (!topic.isDirectory()) continue;
      const dir = `${group.name}/${topic.name}`;
      for (const f of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
        const rel = `${dir}/${f.name}`;
        if (f.isFile() && (FILE_RE.test(rel) || DOC_RE.test(rel) || VISUALIZER_RE.test(rel)))
          files.push(rel);
      }
    }
  }
  return { files: files.sort() };
}

const readBody = (req: IncomingMessage) =>
  new Promise<Record<string, unknown>>((resolve, reject) => {
    let data = '';
    req.on('data', (c: Buffer) => (data += c));
    req.on('end', () => {
      try {
        resolve(JSON.parse(data || '{}') as Record<string, unknown>);
      } catch (e) {
        reject(e);
      }
    });
  });

export function fsPlugin(): Plugin {
  let root = path.resolve('src');
  const safePath = (rel: unknown, { docs = false } = {}) => {
    if (typeof rel !== 'string' || rel.includes('..')) return null;
    if (!FILE_RE.test(rel) && !(docs && DOC_RE.test(rel))) return null;
    const abs = path.resolve(root, rel);
    return abs.startsWith(root + path.sep) ? abs : null;
  };
  return {
    name: 'js-fs',
    apply: 'serve',
    configResolved(config) {
      root = path.resolve(config.root, 'src');
    },
    configureServer(server) {
      // Tell the open playground when topic files change on disk (new topic, edit in another editor).
      server.watcher.on('all', (event, file) => {
        const rel = path.relative(root, file);
        if (rel.startsWith('..') || path.isAbsolute(rel)) return;
        if (event !== 'add' && event !== 'change' && event !== 'unlink') return;
        server.ws.send({
          type: 'custom',
          event: 'pg:fs',
          data: { event, path: rel.split(path.sep).join('/') },
        });
      });
      server.middlewares.use('/__fs', async (req, res) => {
        const url = new URL(req.url ?? '/', 'http://x');
        const send = (code: number, body: unknown) => {
          res.statusCode = code;
          res.setHeader('content-type', 'application/json');
          res.end(JSON.stringify(body));
        };
        try {
          if (req.method === 'POST') {
            // Block cross-site writes: require JSON (forces a CORS preflight we never grant) and a same-host Origin.
            const origin = req.headers.origin;
            const okOrigin = !origin || new URL(origin).host === req.headers.host;
            if (!okOrigin || !String(req.headers['content-type']).startsWith('application/json'))
              return send(403, { error: 'forbidden' });
          }
          if (req.method === 'GET' && url.pathname === '/list') return send(200, list(root));
          if (req.method === 'GET' && url.pathname === '/read') {
            const abs = safePath(url.searchParams.get('path'), { docs: true });
            if (!abs || !fs.existsSync(abs)) return send(404, { error: 'not found' });
            return send(200, { content: fs.readFileSync(abs, 'utf8') });
          }
          if (req.method === 'POST' && url.pathname === '/write') {
            const { path: rel, content } = await readBody(req);
            const abs = safePath(rel);
            if (!abs || typeof content !== 'string') return send(400, { error: 'bad path' });
            if (!fs.existsSync(path.dirname(abs)))
              return send(404, { error: 'topic folder not found' });
            fs.writeFileSync(abs, content);
            return send(200, { ok: true });
          }
          send(404, { error: 'unknown route' });
        } catch (e) {
          send(500, { error: String(e) });
        }
      });
    },
  };
}
