// A small stand-in for GitHub Pages: serves a finished build under /mostlysocks/, with plain 404s and no clever fallbacks.
// Run directly it serves DIST (default dist) on PORT (default 4173). The offline tests start their own and swap `root`.
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2',
};
const BASE = '/mostlysocks/';

/** @param {{root: string, port?: number}} opts */
export async function serve({ root, port = 0 }) {
  const site = { root: resolve(root), url: '', /** Paths asked for. @type {string[]} */ seen: [], close: async () => {} };
  const server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
    site.seen.push(path);
    if (path === BASE.slice(0, -1)) { res.writeHead(301, { Location: BASE }).end(); return; }
    let file = path.startsWith(BASE) ? join(site.root, normalize(`/${path.slice(BASE.length)}`)) : '';
    try {
      if (file && (await stat(file)).isDirectory()) file = join(file, 'index.html');
      const body = await readFile(file);
      res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'max-age=600' }).end(body);
    } catch { res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found'); }
  });
  await new Promise((done, fail) => { server.once('error', fail); server.listen(port, '127.0.0.1', () => done(undefined)); });
  const at = server.address();
  site.url = `http://127.0.0.1:${typeof at === 'object' && at ? at.port : port}${BASE}`;
  site.close = () => new Promise((done) => { server.close(() => done()); server.closeAllConnections(); });
  return site;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const site = await serve({ root: process.env.DIST ?? 'dist', port: Number(process.env.PORT ?? 4173) });
  console.log(site.url);
}
