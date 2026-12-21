# Jannes Esterhuysen, portfolio and CV

Static career portfolio and CV, served by GitHub Pages at
[jannesester.github.io/My-Site](https://jannesester.github.io/My-Site/).

| Route | Purpose |
| --- | --- |
| `/My-Site/` | Main portfolio |
| `/My-Site/cv/` | Two-page A4 CV with a print button |
| `/My-Site/for/energy/` | Unlisted tailored page (noindex) |
| `/My-Site/for/mining/` | Unlisted tailored page (noindex) |

## How it works

All copy lives in one file, `src/content.mjs`. Templates in `src/render.mjs`
turn it into plain HTML, and `scripts/build.mjs` writes the pages to the
repository root, which is where GitHub Pages serves from. Every internal link
is relative, so the site works under the `/My-Site/` subpath and locally.

The generated files (`index.html`, `404.html`, `cv/`, `for/`, `assets/`,
`.nojekyll`) are committed. Edit `src/`, never the generated files.

## Adding a tailored page

Copy an entry in `pages.tailored` inside `src/content.mjs`, give it a new
`slug`, headline, callout, and case study `order`, then run `npm run build`.
The page appears at `/My-Site/for/<slug>/`, marked noindex and linked from
nowhere. Only use facts already in the content file.

## Commands

```sh
npm install
npm run build          # regenerate the site from src/
npm run serve          # http://127.0.0.1:4173/My-Site/
npm test               # copy rules, facts, links, and data checks
npx playwright install chromium
npm run test:browser   # 320px to 1440px layout, axe WCAG 2.2 AA, filter, focus, print
npm run verify         # all of the above
```

The tests enforce the copy rules on every build: no financial figures, no em
dashes, en dashes, or spaced hyphens, Complete DJ and Stomp Sphere kept apart,
only verified URLs, and no private contact details. CI runs the same checks
on every pull request and fails if the committed site is out of date.

## Contact email

`contact.email` in `src/content.mjs` is empty on purpose. Add a public address
there to fill in the recipient of the "Draft in your email app" button.
