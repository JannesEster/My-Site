import { mkdir, rm, writeFile, copyFile, readdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, pages, caseStudies } from '../src/content.mjs';
import { renderPortfolio, renderCv, render404 } from '../src/render.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// GitHub Pages serves the repository root of `main`, so the build writes there.
// These are the only generated paths; everything under them is rebuilt each run.
export const GENERATED = ['index.html', '404.html', '.nojekyll', 'cv', 'for', 'assets'];

function validate() {
  const ids = new Set(caseStudies.map((c) => c.id));
  const check = (label, order) => {
    const seen = new Set(order);
    if (seen.size !== order.length) throw new Error(`${label}: duplicate case study in order`);
    for (const id of order) if (!ids.has(id)) throw new Error(`${label}: unknown case study "${id}"`);
    for (const id of ids) if (!seen.has(id)) throw new Error(`${label}: case study "${id}" missing from order`);
  };
  check('home', pages.home.order);
  const slugs = new Set();
  for (const page of pages.tailored) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(page.slug)) throw new Error(`invalid slug "${page.slug}"`);
    if (slugs.has(page.slug)) throw new Error(`duplicate slug "${page.slug}"`);
    slugs.add(page.slug);
    check(`for/${page.slug}`, page.order);
  }
}

async function write(path, contents) {
  const full = join(root, path);
  await mkdir(dirname(full), { recursive: true });
  await writeFile(full, contents);
}

export async function build() {
  validate();
  for (const path of GENERATED) await rm(join(root, path), { recursive: true, force: true });

  const routes = [];
  const emit = async (path, html) => {
    await write(path, html);
    routes.push(path);
  };

  await emit(
    'index.html',
    renderPortfolio(pages.home, {
      depth: 0,
      canonical: site.url,
      noindex: false,
      title: 'Jannes Esterhuysen, operational leader and AI software builder, Perth',
    }),
  );
  await emit('cv/index.html', renderCv());
  for (const page of pages.tailored) {
    await emit(
      `for/${page.slug}/index.html`,
      renderPortfolio(page, {
        depth: 2,
        canonical: null,
        noindex: true,
        title: `Jannes Esterhuysen for ${page.title}`,
      }),
    );
  }
  await emit('404.html', render404());
  await write('.nojekyll', '');

  const assetsSrc = join(root, 'src', 'assets');
  await mkdir(join(root, 'assets'), { recursive: true });
  for (const file of await readdir(assetsSrc)) {
    await copyFile(join(assetsSrc, file), join(root, 'assets', file));
  }
  return routes;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const routes = await build();
  console.log(`Built ${routes.length} pages:\n${routes.map((r) => `  ${r}`).join('\n')}`);
}
