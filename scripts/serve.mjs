// Serves the built site the way GitHub Pages does for a project site:
// everything lives under /My-Site/, directories resolve to index.html,
// directory paths without a trailing slash redirect, and misses get 404.html.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site } from '../src/content.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const base = site.basePath;
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || '127.0.0.1';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
};

const isFile = async (path) => (await stat(path).catch(() => null))?.isFile() ?? false;
const isDir = async (path) => (await stat(path).catch(() => null))?.isDirectory() ?? false;

async function send(res, status, path) {
  res.writeHead(status, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' });
  res.end(await readFile(path));
}

const server = createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  if (`${pathname}/` === base) {
    res.writeHead(301, { location: base });
    return res.end();
  }
  if (!pathname.startsWith(base)) return send(res, 404, join(root, '404.html'));

  const relative = normalize(decodeURIComponent(pathname.slice(base.length)));
  const target = join(root, relative);
  if (!target.startsWith(root) || relative.split(sep).some((part) => part !== '.' && part.startsWith('.'))) {
    return send(res, 404, join(root, '404.html'));
  }
  if (await isDir(target)) {
    if (!pathname.endsWith('/')) {
      res.writeHead(301, { location: `${pathname}/` });
      return res.end();
    }
    if (await isFile(join(target, 'index.html'))) return send(res, 200, join(target, 'index.html'));
  } else if (await isFile(target)) {
    return send(res, 200, target);
  }
  return send(res, 404, join(root, '404.html'));
});

server.listen(port, host, () => {
  console.log(`Serving http://${host}:${port}${base}`);
});
