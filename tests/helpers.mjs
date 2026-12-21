import { readFile, readdir } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const SKIP_DIRS = new Set(['.git', 'node_modules', 'test-results', 'playwright-report', 'blob-report']);
const SKIP_FILES = new Set(['package-lock.json']);

export async function walk(dir = root) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) out.push(...(await walk(join(dir, entry.name))));
    } else if (!SKIP_FILES.has(entry.name)) {
      out.push(relative(root, join(dir, entry.name)));
    }
  }
  return out.sort();
}

export const read = (path) => readFile(join(root, path), 'utf8');

// Built HTML pages and the public URL each one is served at.
export const PAGES = [
  { file: 'index.html', path: '' },
  { file: 'cv/index.html', path: 'cv/' },
  { file: 'for/energy/index.html', path: 'for/energy/' },
  { file: 'for/mining/index.html', path: 'for/mining/' },
  // 404.html is served for any missing path, so check it from a deep one.
  { file: '404.html', path: 'some/missing/deep/path' },
];

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' };

export function visibleText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<head[\s\S]*?<\/head>/i, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, name) => ENTITIES[name])
    .replace(/\s+/g, ' ')
    .trim();
}

// Text a person or crawler can read: visible copy plus titles, meta content,
// alt text and aria labels.
export function allCopy(html) {
  const attrs = [...html.matchAll(/\b(?:content|alt|aria-label|title)="([^"]*)"/g)].map((m) => m[1]);
  const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '';
  return [visibleText(html), title, ...attrs].join(' \n ');
}

export const attrValues = (html, name) =>
  [...html.matchAll(new RegExp(`\\b${name}="([^"]*)"`, 'g'))].map((m) =>
    m[1].replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"'),
  );

export const excerpt = (text, index) => JSON.stringify(text.slice(Math.max(0, index-40), index+40));
