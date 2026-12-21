import {
  site,
  profile,
  contact,
  atAGlance,
  pillars,
  categories,
  caseStudies,
  teaching,
  career,
  safetySystems,
  qualifications,
} from './content.mjs';

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (value) => String(value).replace(/[&<>"']/g, (ch) => ESCAPES[ch]);

const lowerFirst = (text) => text.charAt(0).toLowerCase() + text.slice(1);
const prefixFor = (depth) => (depth === 0 ? './' : '../'.repeat(depth));
const categoryLabel = (id) => categories.find((c) => c.id === id).label;
const studyById = new Map(caseStudies.map((c) => [c.id, c]));

function head({ prefix, title, description, canonical, noindex }) {
  return `<!doctype html>
<html lang="${site.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex, nofollow">\n' : ''}${canonical ? `<link rel="canonical" href="${esc(canonical)}">\n` : ''}<meta name="theme-color" content="#0b1220">
<meta name="color-scheme" content="dark light">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
${canonical ? `<meta property="og:url" content="${esc(canonical)}">\n` : ''}<link rel="icon" href="${prefix}assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${prefix}assets/site.css">
<script src="${prefix}assets/site.js" defer></script>
</head>`;
}

function header({ prefix, nav }) {
  const links = nav
    .map((item) => `<li><a href="${item.href}"${item.current ? ' aria-current="page"' : ''}>${esc(item.label)}</a></li>`)
    .join('');
  return `<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="${prefix}">
      <span class="brand-mark" aria-hidden="true">JE</span>
      <span class="brand-text"><span class="brand-name">${esc(profile.name)}</span><span class="brand-role">Operations leader, AI software builder</span></span>
    </a>
    <nav class="site-nav" aria-label="Primary">
      <ul>${links}</ul>
    </nav>
  </div>
</header>`;
}

function footer({ prefix }) {
  return `<footer class="site-footer">
  <div class="wrap footer-inner">
    <p>${esc(profile.name)} · ${esc(profile.location)}</p>
    <ul class="footer-links">
      <li><a href="${esc(profile.github)}" rel="noopener">GitHub</a></li>
      <li><a href="${prefix}cv/">CV</a></li>
      <li><a href="#top">Back to top</a></li>
    </ul>
  </div>
</footer>
</body>
</html>
`;
}

function renderDocument({ depth, title, description, canonical, noindex, nav, bodyClass, main }) {
  const prefix = prefixFor(depth);
  return `${head({ prefix, title, description, canonical, noindex })}
<body id="top" class="${bodyClass}">
${header({ prefix, nav })}
<main id="main" tabindex="-1">
${main}
</main>
${footer({ prefix })}`;
}

function sectionHeading(index, id, title, intro) {
  return `<div class="section-head">
      <p class="section-index" aria-hidden="true">${index}</p>
      <h2 id="${id}">${esc(title)}</h2>
      ${intro ? `<p class="section-intro">${esc(intro)}</p>` : ''}
    </div>`;
}

function hero(page, prefix) {
  const glance = atAGlance
    .map((row) => `<div><dt>${esc(row.label)}</dt><dd>${esc(row.value)}</dd></div>`)
    .join('\n          ');
  return `<section class="hero" aria-labelledby="hero-title">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="eyebrow">${esc(page.eyebrow)}</p>
      <h1 id="hero-title">${esc(page.headline)}</h1>
      <p class="lead">${esc(page.lead)}</p>
      <div class="actions">
        <a class="btn btn-primary" href="#work">View case studies</a>
        <a class="btn" href="${prefix}cv/">Open the CV</a>
        <a class="btn btn-quiet" href="#contact">Grab a coffee</a>
      </div>
    </div>
    <aside class="glance" aria-labelledby="glance-title">
      <h2 id="glance-title" class="glance-title">At a glance</h2>
      <dl>
          ${glance}
      </dl>
      <a class="glance-link" href="${esc(profile.github)}" rel="noopener">${esc(profile.githubLabel)}</a>
    </aside>
  </div>
</section>`;
}

function callout(page) {
  if (!page.callout) return '';
  const points = page.callout.points.map((p) => `<li>${esc(p)}</li>`).join('\n        ');
  return `<section class="callout" aria-labelledby="callout-title">
  <div class="wrap">
    <div class="callout-box">
      <h2 id="callout-title">${esc(page.callout.heading)}</h2>
      <ul>
        ${points}
      </ul>
    </div>
  </div>
</section>`;
}

function strengths() {
  const cards = pillars
    .map(
      (p, i) => `<li class="pillar">
        <p class="pillar-num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</p>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.body)}</p>
      </li>`,
    )
    .join('\n      ');
  return `<section id="strengths" class="section" aria-labelledby="strengths-title">
  <div class="wrap">
    ${sectionHeading('01', 'strengths-title', 'Core strengths', 'Calm, plain-English delivery from someone who has run crews, sites, and live events, and now ships production software.')}
    <ol class="pillars">
      ${cards}
    </ol>
  </div>
</section>`;
}

function caseCard(study) {
  const rows = [
    ['Problem', `<p>${esc(study.problem)}</p>`],
    ['Solution', `<p>${esc(study.solution)}</p>`],
  ];
  if (study.safeguards) {
    rows.push([study.safeguardsLabel, `<ul>${study.safeguards.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`]);
  }
  if (study.outcome) rows.push(['Outcome', `<p>${esc(study.outcome)}</p>`]);
  if (study.note) rows.push(['Confidentiality', `<p>${esc(study.note)}</p>`]);

  const body = rows.map(([dt, dd]) => `<div><dt>${esc(dt)}</dt><dd>${dd}</dd></div>`).join('\n          ');
  const tags = study.categories.map((c) => `<span class="tag">${esc(categoryLabel(c))}</span>`).join('');
  const link = study.link
    ? `\n        <a class="case-link" href="${esc(study.link.href)}" rel="noopener">${esc(study.link.label)}<span class="ext" aria-hidden="true">↗</span></a>`
    : '';

  return `<li class="case" id="case-${study.id}" data-categories="${study.categories.join(' ')}">
      <article aria-labelledby="case-${study.id}-title">
        <p class="case-sector">${esc(study.sector)}</p>
        <h3 id="case-${study.id}-title">${esc(study.title)}</h3>
        <p class="case-sub">${esc(study.subtitle)}</p>
        <p class="case-tags">${tags}</p>
        <dl class="case-body">
          ${body}
        </dl>
        <ul class="stack" aria-label="Technology used">${study.stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>${link}
      </article>
    </li>`;
}

function work(page) {
  const buttons = categories
    .map(
      (c) =>
        `<button type="button" class="filter" data-filter="${c.id}" aria-pressed="${c.id === 'all' ? 'true' : 'false'}">${esc(c.label)}</button>`,
    )
    .join('\n        ');
  const cards = page.order.map((id) => caseCard(studyById.get(id))).join('\n    ');
  return `<section id="work" class="section section-alt" aria-labelledby="work-title">
  <div class="wrap">
    ${sectionHeading('02', 'work-title', 'Production case studies', 'Verified production builds across field operations, aviation, events, and business automation. Filter by the work you care about.')}
    <div class="filters" role="group" aria-label="Filter case studies by category" data-filters hidden>
        ${buttons}
    </div>
    <p class="filter-status" id="filter-status" aria-live="polite"></p>
    <ul class="cases" data-cases>
    ${cards}
    </ul>
  </div>
</section>`;
}

function teachingSection() {
  return `<section id="teaching" class="section" aria-labelledby="teaching-title">
  <div class="wrap">
    ${sectionHeading('03', 'teaching-title', 'Technical teaching and communication', 'Explaining technical work plainly, to people who have never done it before.')}
    <article class="teach" aria-labelledby="teach-name">
      <div class="teach-head">
        <h3 id="teach-name">${esc(teaching.title)}</h3>
        <p class="meta">${esc(teaching.place)} · ${esc(teaching.dates)}</p>
      </div>
      <p>${esc(teaching.summary)}</p>
      <ul class="checklist">${teaching.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
    </article>
  </div>
</section>`;
}

function careerSection() {
  const roles = career
    .map(
      (r) => `<li class="role">
        <div class="role-head">
          <h3>${esc(r.role)}</h3>
          ${r.dates ? `<p class="meta">${esc(r.dates)}</p>` : ''}
        </div>
        ${r.org ? `<p class="role-org">${esc(r.org)}</p>` : ''}
        <p>${esc(r.body)}</p>
      </li>`,
    )
    .join('\n      ');
  const quals = qualifications
    .map(
      (q) =>
        `<li><span class="qual-name">${esc(q.name)}</span>${q.issuer ? `<span class="qual-meta">${esc(q.issuer)}${q.status ? `, ${esc(lowerFirst(q.status))}` : ''}</span>` : ''}</li>`,
    )
    .join('');
  return `<section id="career" class="section section-alt" aria-labelledby="career-title">
  <div class="wrap">
    ${sectionHeading('04', 'career-title', 'Industrial and operational career', 'Offshore facilities, WA mine sites, industrial workshops, and high-volume live events.')}
    <div class="career-grid">
      <ol class="roles">
      ${roles}
      </ol>
      <div class="career-side">
        <section class="panel" aria-labelledby="safety-title">
          <h3 id="safety-title">WA safety systems</h3>
          <p>Experienced working within:</p>
          <ul class="chips">${safetySystems.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
        </section>
        <section class="panel" aria-labelledby="quals-title">
          <h3 id="quals-title">Qualifications and education</h3>
          <ul class="quals">${quals}</ul>
        </section>
      </div>
    </div>
  </div>
</section>`;
}

function mailtoHref() {
  const query = `subject=${encodeURIComponent(contact.emailSubject)}&body=${encodeURIComponent(contact.template)}`;
  return `mailto:${contact.email}?${query}`;
}

function contactSection() {
  return `<section id="contact" class="section contact" aria-labelledby="contact-title">
  <div class="wrap contact-grid">
    <div>
      ${sectionHeading('05', 'contact-title', contact.heading, contact.intro)}
      <div class="actions">
        <a class="btn btn-primary" href="${esc(profile.github)}" rel="noopener">Find me on GitHub</a>
        <button type="button" class="btn" data-copy="contact-template" hidden>Copy coffee invite</button>
        <a class="btn btn-quiet" href="${esc(mailtoHref())}">Draft in your email app</a>
      </div>
      <p class="copy-status" id="copy-status" role="status" aria-live="polite"></p>
    </div>
    <figure class="template">
      <figcaption>Coffee invite template</figcaption>
      <pre id="contact-template" tabindex="0">${esc(contact.template)}</pre>
    </figure>
  </div>
</section>`;
}

const portfolioNav = (prefix) => [
  { label: 'Strengths', href: '#strengths' },
  { label: 'Work', href: '#work' },
  { label: 'Teaching', href: '#teaching' },
  { label: 'Career', href: '#career' },
  { label: 'CV', href: `${prefix}cv/` },
  { label: 'Contact', href: '#contact' },
];

export function renderPortfolio(page, { depth, canonical, noindex, title }) {
  const prefix = prefixFor(depth);
  const main = [hero(page, prefix), callout(page), strengths(), work(page), teachingSection(), careerSection(), contactSection()]
    .filter(Boolean)
    .join('\n');
  return renderDocument({
    depth,
    title,
    description: `${profile.name}, ${profile.role.toLowerCase()} in Perth, Western Australia. ${profile.positioning}`,
    canonical,
    noindex,
    nav: portfolioNav(prefix),
    bodyClass: 'page-portfolio',
    main,
  });
}

export function renderCv() {
  const depth = 1;
  const prefix = prefixFor(depth);
  const work = caseStudies
    .map(
      (c) => `<li><h3>${esc(c.title)} <span class="cv-sub">${esc(c.subtitle)}</span></h3><p>${esc(c.cv)}</p></li>`,
    )
    .join('\n        ');
  const roles = career
    .map(
      (r) => `<li><div class="cv-row"><h3>${esc(r.role)}${r.org ? `, ${esc(r.org)}` : ''}</h3>${r.dates ? `<p class="cv-dates">${esc(r.dates)}</p>` : ''}</div><p>${esc(r.body)}</p></li>`,
    )
    .join('\n        ');
  const quals = qualifications
    .map((q) => `<li>${esc(q.name)}${q.issuer ? `, ${esc(q.issuer)}` : ''}${q.status ? ` (${esc(lowerFirst(q.status))})` : ''}</li>`)
    .join('');

  const main = `<div class="wrap cv-toolbar">
  <a class="btn btn-quiet" href="${prefix}">Back to portfolio</a>
  <button type="button" class="btn btn-primary" data-print hidden>Print or save as PDF</button>
</div>
<article class="cv-sheet" aria-labelledby="cv-name">
  <header class="cv-header">
    <h1 id="cv-name">${esc(profile.name)}</h1>
    <p class="cv-role">${esc(profile.role)}</p>
    <ul class="cv-contact">
      <li>${esc(profile.location)}</li>
      <li>${esc(profile.citizenship)}</li>
      <li><a href="${esc(profile.github)}" rel="noopener">${esc(profile.githubLabel)}</a></li>
      <li><a href="${esc(site.url)}">jannesester.github.io/My-Site</a></li>
    </ul>
  </header>
  <section class="cv-section" aria-labelledby="cv-profile">
    <h2 id="cv-profile">Profile</h2>
    <p>${esc(profile.positioning)} ${esc(profile.summary)}</p>
  </section>
  <section class="cv-section" aria-labelledby="cv-strengths">
    <h2 id="cv-strengths">Core strengths</h2>
    <ul class="cv-list">
        ${pillars.map((p) => `<li><strong>${esc(p.title)}.</strong> ${esc(p.body)}</li>`).join('\n        ')}
    </ul>
  </section>
  <section class="cv-section" aria-labelledby="cv-work">
    <h2 id="cv-work">Selected production work</h2>
    <ul class="cv-entries">
        ${work}
    </ul>
  </section>
  <section class="cv-section" aria-labelledby="cv-career">
    <h2 id="cv-career">Industrial and operational career</h2>
    <ul class="cv-entries">
        ${roles}
    </ul>
  </section>
  <section class="cv-section" aria-labelledby="cv-teaching">
    <h2 id="cv-teaching">Technical teaching</h2>
    <div class="cv-row"><h3>${esc(teaching.title)}, ${esc(teaching.place)}</h3><p class="cv-dates">${esc(teaching.dates)}</p></div>
    <p>${esc(teaching.summary)} ${esc(teaching.points.join(', '))}.</p>
  </section>
  <div class="cv-columns">
    <section class="cv-section" aria-labelledby="cv-safety">
      <h2 id="cv-safety">WA safety systems</h2>
      <p>${esc(safetySystems.join(', '))}</p>
    </section>
    <section class="cv-section" aria-labelledby="cv-quals">
      <h2 id="cv-quals">Qualifications and education</h2>
      <ul class="cv-list">${quals}</ul>
    </section>
  </div>
  <section class="cv-section cv-coffee" aria-labelledby="cv-coffee">
    <h2 id="cv-coffee">${esc(contact.heading)}</h2>
    <p>${esc(contact.intro)} Portfolio and case studies: ${esc(site.url)}</p>
  </section>
</article>`;

  return renderDocument({
    depth,
    title: `CV, ${profile.name}`,
    description: `Two-page CV for ${profile.name}, ${profile.role.toLowerCase()} in Perth, Western Australia.`,
    canonical: `${site.url}cv/`,
    noindex: false,
    nav: [
      { label: 'Portfolio', href: prefix },
      { label: 'Work', href: `${prefix}#work` },
      { label: 'Career', href: `${prefix}#career` },
      { label: 'CV', href: './', current: true },
      { label: 'Contact', href: `${prefix}#contact` },
    ],
    bodyClass: 'page-cv',
    main,
  });
}

export function render404() {
  const base = site.basePath;
  return `${head({ prefix: base, title: `Page not found, ${profile.name}`, description: 'This page could not be found.', canonical: null, noindex: true })}
<body id="top" class="page-404">
<a class="skip-link" href="#main">Skip to content</a>
<main id="main" tabindex="-1" class="wrap notfound">
  <p class="eyebrow">Page not found</p>
  <h1>That page is not here.</h1>
  <p class="lead">The link may be out of date. Everything lives on the main portfolio.</p>
  <div class="actions">
    <a class="btn btn-primary" href="${base}">Go to the portfolio</a>
    <a class="btn" href="${base}cv/">Open the CV</a>
  </div>
</main>
</body>
</html>
`;
}
