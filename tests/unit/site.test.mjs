import { test, describe, before } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { root, walk, read, PAGES, visibleText, allCopy, attrValues, excerpt } from '../helpers.mjs';
import { build } from '../../scripts/build.mjs';
import { site, pages, caseStudies, categories, pillars, career, qualifications, profile } from '../../src/content.mjs';

const BASE = new URL(site.url);
const EM_DASH = '\u2014';
const EN_DASH = '\u2013';
const OTHER_DASHES = ['\u2012', '\u2015', '\u2212'];
const SPACED_HYPHEN = new RegExp(' \\x2d ');
const SPACED_HYPHEN_TEXT = new RegExp('\\s\\x2d\\s');

const html = {};
const copy = {};
let authoredFiles = [];

before(async () => {
  for (const page of PAGES) {
    html[page.file] = await read(page.file);
    copy[page.file] = allCopy(html[page.file]);
  }
  authoredFiles = (await walk()).filter((f) => /\.(html|css|js|mjs|json|md|svg|txt|ya?ml)$/.test(f));
});

describe('build output', () => {
  test('every route and asset exists', () => {
    for (const file of [...PAGES.map((p) => p.file), 'assets/site.css', 'assets/site.js', 'assets/favicon.svg', '.nojekyll']) {
      assert.ok(existsSync(join(root, file)), `${file} is missing`);
    }
  });

  test('committed output matches a fresh build of src/', async () => {
    const files = (await walk()).filter((f) => /^(index\.html|404\.html|cv\/|for\/|assets\/)/.test(f));
    const before = Object.fromEntries(await Promise.all(files.map(async (f) => [f, await read(f)])));
    await build();
    const after = (await walk()).filter((f) => /^(index\.html|404\.html|cv\/|for\/|assets\/)/.test(f));
    assert.deepEqual(after, files, 'generated file list changed, run npm run build and commit');
    for (const f of files) assert.equal(await read(f), before[f], `${f} is stale, run npm run build and commit`);
  });

  test('one tailored page is generated per config entry and no others', async () => {
    const generated = (await walk()).filter((f) => f.startsWith('for/'));
    assert.deepEqual(generated, pages.tailored.map((p) => `for/${p.slug}/index.html`).sort());
  });
});

describe('hard rule: no em dashes, en dashes, or spaced hyphens', () => {
  test('no em or en dashes in any authored file', async () => {
    for (const file of authoredFiles) {
      const text = await read(file);
      for (const ch of [EM_DASH, EN_DASH, ...OTHER_DASHES]) {
        const at = text.indexOf(ch);
        assert.equal(at, -1, `${file} contains U+${ch.codePointAt(0).toString(16)} near ${excerpt(text, at)}`);
      }
    }
  });

  test('no spaced hyphens in rendered copy', () => {
    for (const [file, text] of Object.entries(copy)) {
      const m = text.match(SPACED_HYPHEN_TEXT);
      assert.equal(m, null, `${file}: spaced hyphen near ${m && excerpt(text, m.index)}`);
    }
  });

  test('no spaced hyphens in source, markup, styles, scripts, or docs', async () => {
    // YAML is excluded because its list syntax requires an indented hyphen.
    for (const file of authoredFiles.filter((f) => !/\.ya?ml$/.test(f))) {
      const text = await read(file);
      const m = text.match(SPACED_HYPHEN);
      assert.equal(m, null, `${file}: spaced hyphen near ${m && excerpt(text, m.index)}`);
    }
  });
});

describe('hard rule: zero financial figures', () => {
  const BANNED_WORDS = /\b(salary|salaries|income|bonus(es)?|ABN|etsy|revenue|profits?|turnover|earnings|AUD|USD|net worth|per annum)\b/i;

  test('no currency symbols, percentages, or financial words in rendered copy', () => {
    for (const [file, text] of Object.entries(copy)) {
      assert.doesNotMatch(text, /[$€£¥]/, `${file} contains a currency symbol`);
      assert.doesNotMatch(text, /%/, `${file} contains a percentage`);
      assert.doesNotMatch(text, BANNED_WORDS, `${file} contains a financial term`);
      assert.doesNotMatch(text, /\b232\b/, `${file} contains the removed growth figure`);
      assert.doesNotMatch(text, /\b\d+(\.\d+)?\s?(k|m|bn|million|billion)\b/i, `${file} contains a money style figure`);
    }
  });

  test('no currency symbols or financial words in raw HTML or the content module', async () => {
    const sources = { ...html, 'src/content.mjs': await read('src/content.mjs'), 'src/render.mjs': await read('src/render.mjs') };
    for (const [file, text] of Object.entries(sources)) {
      assert.doesNotMatch(text.replace(/\$\{/g, ''), /\$/, `${file} contains a dollar sign`);
      assert.doesNotMatch(text, BANNED_WORDS, `${file} contains a financial term`);
      assert.doesNotMatch(text, /\b232\b/, `${file} contains the removed growth figure`);
    }
    assert.doesNotMatch(await read('src/content.mjs'), /%/, 'content module contains a percentage');
  });
});

describe('hard rule: Complete DJ and Stomp Sphere stay separate', () => {
  const cardsOf = (page) =>
    page
      .split('<li class="case"')
      .slice(1)
      .map((chunk) => chunk.slice(0, chunk.indexOf('</article>')));

  test('each portfolio page has one distinct card for each, never mixed', () => {
    for (const file of ['index.html', 'for/energy/index.html', 'for/mining/index.html']) {
      const cards = cardsOf(html[file]);
      const stomp = cards.filter((c) => c.includes('Stomp Sphere'));
      const cdj = cards.filter((c) => c.includes('Complete DJ'));
      assert.equal(stomp.length, 1, `${file}: Stomp Sphere should appear on exactly one card`);
      assert.equal(cdj.length, 1, `${file}: Complete DJ should appear on exactly one card`);
      assert.notEqual(stomp[0], cdj[0]);
      assert.ok(!stomp[0].includes('Complete DJ'), `${file}: Stomp Sphere card mentions Complete DJ`);
      assert.ok(!cdj[0].includes('Stomp Sphere'), `${file}: Complete DJ card mentions Stomp Sphere`);
    }
  });

  test('CV project entries are separate', () => {
    const work = html['cv/index.html'].split('id="cv-work"')[1].split('</section>')[0];
    const entries = work.split('<li>').slice(1);
    assert.equal(entries.length, caseStudies.length);
    for (const entry of entries) {
      assert.ok(!(entry.includes('Stomp Sphere') && entry.includes('Complete DJ')), 'a CV entry mixes both');
    }
  });

  test('no sentence anywhere mentions both', () => {
    for (const [file, text] of Object.entries(copy)) {
      for (const sentence of text.split(/[.!?]\s/)) {
        assert.ok(!(sentence.includes('Stomp Sphere') && sentence.includes('Complete DJ')), `${file}: "${sentence}"`);
      }
    }
  });

  test('content module keeps them as separate entries', () => {
    const stomp = caseStudies.find((c) => c.id === 'stomp-sphere');
    const cdj = caseStudies.find((c) => c.id === 'complete-dj');
    assert.ok(!JSON.stringify(stomp).includes('Complete DJ'));
    assert.ok(!JSON.stringify(cdj).includes('Stomp Sphere'));
  });
});

describe('hard rule: verified facts only', () => {
  test('ECU degree is shown as commenced, never completed', () => {
    for (const file of ['index.html', 'cv/index.html']) {
      const text = copy[file];
      assert.match(text, /Bachelor of Medical Science,? Edith Cowan University,? \(?commenced Jun 2018/);
      assert.doesNotMatch(text, /graduat|completed|BMedSc|B\.Med/i, `${file} implies the degree was completed`);
    }
  });

  test('only verified external URLs are linked', () => {
    const allowed = new Set(['https://restveld.com', profile.github]);
    for (const [file, page] of Object.entries(html)) {
      for (const ref of [...attrValues(page, 'href'), ...attrValues(page, 'src')]) {
        if (!/^https?:/.test(ref)) continue;
        assert.ok(allowed.has(ref) || ref.startsWith(site.url), `${file} links to unverified URL ${ref}`);
      }
    }
  });

  test('no unverified domains are mentioned in copy', () => {
    const allowed = ['restveld.com', 'github.com/JannesEster', 'jannesester.github.io/My-Site'];
    for (const [file, text] of Object.entries(copy)) {
      for (const m of text.matchAll(/\b[a-z0-9.]+\.(com|au|io|org|net|dev|app)\b(\/[\w./-]*)?/gi)) {
        assert.ok(allowed.some((a) => m[0].startsWith(a)), `${file} mentions ${m[0]}`);
      }
    }
  });

  test('no private contact details', () => {
    for (const [file, page] of Object.entries(html)) {
      assert.doesNotMatch(page, /[A-Z0-9._+]+@[A-Z0-9]+\.[A-Z]{2,}/i, `${file} contains an email address`);
      assert.doesNotMatch(visibleText(page), /(\+61|\b0[2-478])[\s\d]{8,}/, `${file} contains a phone number`);
      assert.doesNotMatch(page, /@gmail|facebook\.com|instagram\.com|date of birth/i, `${file} contains private details`);
      assert.doesNotMatch(page, /mailto:[^?"]+@/, `${file} has a mailto recipient`);
    }
  });

  test('Aircraft Propeller Specialists keeps the confidentiality note', () => {
    assert.match(copy['index.html'], /Underlying specifications and operational details remain strictly private/);
  });
});

describe('content and structure', () => {
  test('home hero carries the positioning headline', () => {
    const h1 = html['index.html'].match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1];
    assert.equal(h1, 'Senior operational leader and hands-on AI software builder');
    assert.match(copy['index.html'], /At a glance/);
  });

  test('portfolio pages contain every section, pillar, case study, role and qualification', () => {
    for (const file of ['index.html', 'for/energy/index.html', 'for/mining/index.html']) {
      for (const id of ['strengths', 'work', 'teaching', 'career', 'contact']) {
        assert.match(html[file], new RegExp(`id="${id}"`), `${file} missing #${id}`);
      }
      for (const p of pillars) assert.ok(copy[file].includes(p.title), `${file} missing pillar ${p.title}`);
      for (const r of career) assert.ok(copy[file].includes(r.role), `${file} missing role ${r.role}`);
      for (const q of qualifications) assert.ok(copy[file].includes(q.name), `${file} missing ${q.name}`);
      assert.match(copy[file], /Kinross College FPV Drone Program/);
      assert.match(copy[file], /Sep to Dec 2026/);
      assert.match(copy[file], /Permit to Work \(PTW\)/);
      assert.match(copy[file], /Grab a coffee in Perth/);
      assert.ok(html[file].includes(`href="${profile.github}"`));
    }
  });

  test('case studies render in the configured order with working filter categories', () => {
    const configs = [
      ['index.html', pages.home],
      ...pages.tailored.map((p) => [`for/${p.slug}/index.html`, p]),
    ];
    for (const [file, page] of configs) {
      const ids = [...html[file].matchAll(/<li class="case" id="case-([^"]+)"/g)].map((m) => m[1]);
      assert.deepEqual(ids, page.order, `${file} case order`);
      for (const c of categories.filter((c) => c.id !== 'all')) {
        assert.match(html[file], new RegExp(`data-categories="[^"]*\\b${c.id}\\b`), `${file}: no cards for ${c.label}`);
      }
      for (const c of categories) assert.ok(html[file].includes(`>${c.label}</button>`), `${file}: missing filter ${c.label}`);
    }
  });

  test('tailored pages use their own headline and callout', () => {
    for (const page of pages.tailored) {
      const file = `for/${page.slug}/index.html`;
      assert.equal(html[file].match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1], page.headline);
      for (const point of page.callout.points) assert.ok(copy[file].includes(point), `${file} missing callout point`);
    }
  });

  test('CV has a print button and all core sections', () => {
    const cv = html['cv/index.html'];
    assert.match(cv, /data-print[^>]*>Print or save as PDF<\/button>/);
    for (const heading of ['Profile', 'Core strengths', 'Selected production work', 'Industrial and operational career', 'Technical teaching', 'WA safety systems', 'Qualifications and education']) {
      assert.ok(copy['cv/index.html'].includes(heading), `CV missing ${heading}`);
    }
    for (const c of caseStudies) assert.ok(copy['cv/index.html'].includes(c.title), `CV missing ${c.title}`);
  });
});

describe('indexing', () => {
  test('tailored pages are noindex, nofollow and have no canonical', () => {
    for (const page of pages.tailored) {
      const file = `for/${page.slug}/index.html`;
      assert.match(html[file], /<meta name="robots" content="noindex, nofollow">/);
      assert.doesNotMatch(html[file], /rel="canonical"/);
    }
  });

  test('public pages are indexable and never link to tailored pages', () => {
    for (const file of ['index.html', 'cv/index.html']) {
      assert.doesNotMatch(html[file], /noindex/);
      assert.match(html[file], /rel="canonical"/);
      assert.ok(!attrValues(html[file], 'href').some((h) => h.includes('for/')), `${file} links to an unlisted page`);
    }
  });
});

describe('links under the /My-Site/ subpath', () => {
  test('every internal href and src resolves to a built file and anchor', () => {
    for (const page of PAGES) {
      const pageUrl = new URL(page.path, BASE);
      for (const ref of [...attrValues(html[page.file], 'href'), ...attrValues(html[page.file], 'src')]) {
        if (/^(https?:|mailto:)/.test(ref)) continue;
        if (ref.startsWith('#')) {
          assert.ok(html[page.file].includes(`id="${ref.slice(1)}"`), `${page.file}: anchor ${ref} not found`);
          continue;
        }
        const url = new URL(ref, pageUrl);
        assert.equal(url.origin, BASE.origin, `${page.file}: ${ref}`);
        assert.ok(url.pathname.startsWith(site.basePath), `${page.file}: ${ref} escapes ${site.basePath}`);
        let file = url.pathname.slice(site.basePath.length);
        if (file === '' || file.endsWith('/')) file += 'index.html';
        const full = join(root, file);
        assert.ok(existsSync(full) && statSync(full).isFile(), `${page.file}: ${ref} resolves to missing ${file}`);
        if (url.hash) {
          const target = file === page.file ? html[page.file] : html[file];
          assert.ok(target, `${page.file}: ${ref} points into an unknown page`);
          assert.ok(target.includes(`id="${url.hash.slice(1)}"`), `${page.file}: anchor ${ref} not found`);
        }
      }
    }
  });

  test('styles use system fonts and load nothing external', async () => {
    const css = await read('assets/site.css');
    assert.doesNotMatch(css, /@import|@font-face|url\(/);
    for (const page of Object.values(html)) assert.doesNotMatch(page, /fonts\.googleapis|fonts\.gstatic/);
  });
});
