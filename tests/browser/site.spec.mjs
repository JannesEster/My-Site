import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const ROUTES = ['', 'cv/', 'for/energy/', 'for/mining/'];
const PORTFOLIO_ROUTES = ['', 'for/energy/', 'for/mining/'];
const WIDTHS = [320, 360, 390, 768, 1024, 1280, 1440];
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

function watch(page) {
  const problems = [];
  page.on('request', (r) => {
    if (!r.url().startsWith('http://127.0.0.1')) problems.push(`external request ${r.url()}`);
  });
  page.on('response', (r) => {
    if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`);
  });
  page.on('requestfailed', (r) => problems.push(`failed ${r.url()}`));
  page.on('console', (m) => {
    if (m.type() === 'error') problems.push(`console error ${m.text()}`);
  });
  page.on('pageerror', (e) => problems.push(`page error ${e.message}`));
  return problems;
}

const visibleCaseIds = (page) =>
  page.locator('.case:visible').evaluateAll((els) => els.map((el) => el.id.replace('case-', '')));

for (const route of ROUTES) {
  test.describe(`/My-Site/${route}`, () => {
    for (const width of WIDTHS) {
      test(`no horizontal scroll, broken requests, or errors at ${width}px`, async ({ page }) => {
        const problems = watch(page);
        await page.setViewportSize({ width, height: 900 });
        await page.goto(route, { waitUntil: 'networkidle' });
        const { scrollWidth, clientWidth } = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
        }));
        expect(scrollWidth, `page is ${scrollWidth}px wide in a ${clientWidth}px viewport`).toBeLessThanOrEqual(clientWidth);
        const overflowing = await page.evaluate(() =>
          [...document.querySelectorAll('body *')]
            .filter((el) => el.getBoundingClientRect().right > document.documentElement.clientWidth + 0.5)
            .map((el) => `${el.tagName.toLowerCase()}.${el.className}`),
        );
        expect(overflowing).toEqual([]);
        expect(problems).toEqual([]);
      });
    }

    for (const width of [320, 1280]) {
      test(`passes axe WCAG 2.2 AA checks at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(route);
        const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();
        const summary = results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
        expect(summary).toEqual([]);
      });
    }

    test('interactive controls are at least 48px tap targets at 320px', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 });
      await page.goto(route);
      const small = await page
        .locator('.btn:visible, button:visible, .site-nav a, .footer-links a, .case-link, .glance-link, .brand')
        .evaluateAll((els) =>
          els
            .map((el) => ({ el, r: el.getBoundingClientRect() }))
            .filter(({ r }) => r.height < 48 || r.width < 48)
            .map(({ el, r }) => `${el.textContent.trim()} (${Math.round(r.width)}x${Math.round(r.height)})`),
        );
      expect(small).toEqual([]);
    });

    test('keyboard focus is always visible', async ({ page }) => {
      await page.goto(route);
      for (let i = 0; i < 14; i += 1) {
        await page.keyboard.press('Tab');
        const focus = await page.evaluate(() => {
          const el = document.activeElement;
          const style = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          return { tag: el.tagName, text: el.textContent.trim().slice(0, 30), outline: style.outlineStyle, width: parseFloat(style.outlineWidth), visible: r.width > 0 && r.height > 0 };
        });
        if (focus.tag === 'BODY') continue;
        expect(focus.outline, `${focus.text} has no focus outline`).not.toBe('none');
        expect(focus.width).toBeGreaterThanOrEqual(2);
        expect(focus.visible, `${focus.text} is focused but invisible`).toBe(true);
      }
    });
  });
}

test.describe('subpath routing like GitHub Pages', () => {
  test('every internal link on every page returns 200', async ({ page, request }) => {
    const links = new Set();
    for (const route of [...ROUTES, 'missing-page/']) {
      await page.goto(route);
      const refs = await page
        .locator('a[href]:not([href^="#"]), link[href], script[src]')
        .evaluateAll((els) => els.map((el) => el.href || el.src));
      for (const ref of refs) if (ref.startsWith('http://127.0.0.1')) links.add(ref.split('#')[0]);
    }
    const paths = [...links].map((l) => new URL(l).pathname);
    for (const expected of ['/My-Site/', '/My-Site/cv/', '/My-Site/assets/site.css', '/My-Site/assets/site.js', '/My-Site/assets/favicon.svg']) {
      expect(paths).toContain(expected);
    }
    for (const link of links) {
      expect(new URL(link).pathname.startsWith('/My-Site/'), link).toBe(true);
      const res = await request.get(link);
      expect(res.status(), link).toBe(200);
    }
  });

  test('directory URLs without a trailing slash redirect and still load assets', async ({ page }) => {
    const problems = watch(page);
    for (const route of ['cv', 'for/energy', 'for/mining']) {
      const res = await page.goto(route);
      expect(res.status()).toBe(200);
      expect(page.url()).toMatch(new RegExp(`/My-Site/${route}/$`));
      await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(11, 18, 32)');
    }
    expect(problems).toEqual([]);
  });

  test('unknown paths get the styled 404 page', async ({ page }) => {
    const res = await page.goto('no/such/page/');
    expect(res.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('That page is not here.');
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(11, 18, 32)');
    await page.getByRole('link', { name: 'Go to the portfolio' }).click();
    await expect(page).toHaveURL(/\/My-Site\/$/);
  });
});

test.describe('case study filter', () => {
  for (const route of PORTFOLIO_ROUTES) {
    test(`filters by category with mouse and keyboard on /My-Site/${route}`, async ({ page }) => {
      await page.goto(route);
      const group = page.getByRole('group', { name: 'Filter case studies by category' });
      await expect(group).toBeVisible();
      await expect(page.locator('.case:visible')).toHaveCount(6);

      await group.getByRole('button', { name: 'AI and Automation' }).click();
      expect((await visibleCaseIds(page)).sort()).toEqual(['ai-operations-fleet', 'parametric-cad']);
      await expect(group.getByRole('button', { name: 'AI and Automation' })).toHaveAttribute('aria-pressed', 'true');
      await expect(group.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'false');
      await expect(page.locator('#filter-status')).toHaveText('Showing 2 of 6 case studies in AI and Automation.');

      await group.getByRole('button', { name: 'Web and Portals' }).focus();
      await page.keyboard.press('Enter');
      expect((await visibleCaseIds(page)).sort()).toEqual(['complete-dj', 'restveld', 'stomp-sphere']);

      await group.getByRole('button', { name: 'Field and Aviation' }).focus();
      await page.keyboard.press('Space');
      expect((await visibleCaseIds(page)).sort()).toEqual(['aircraft-propeller-specialists', 'restveld']);

      await group.getByRole('button', { name: 'All' }).click();
      await expect(page.locator('.case:visible')).toHaveCount(6);
      await expect(page.locator('#filter-status')).toHaveText('Showing all 6 case studies.');
    });
  }

  test('the page works without JavaScript', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('');
    await expect(page.locator('[data-filters]')).toBeHidden();
    await expect(page.locator('.case:visible')).toHaveCount(6);
    await expect(page.getByRole('button', { name: 'Copy coffee invite' })).toBeHidden();
    await expect(page.getByRole('link', { name: 'Draft in your email app' })).toBeVisible();
    await page.goto('cv/');
    await expect(page.getByRole('button', { name: 'Print or save as PDF' })).toBeHidden();
    await context.close();
  });
});

test.describe('navigation and contact', () => {
  test('skip link is the first tab stop and moves focus to main content', async ({ page }) => {
    await page.goto('');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    const box = await skip.boundingBox();
    expect(box.y).toBeGreaterThanOrEqual(0);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main$/);
    await expect(page.locator('#main')).toBeFocused();
  });

  test('tailored pages are unlisted and noindex', async ({ page }) => {
    for (const route of ['for/energy/', 'for/mining/']) {
      await page.goto(route);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
      await expect(page.locator('#callout-title')).toBeVisible();
    }
    await page.goto('');
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    await expect(page.locator('a[href*="for/"]')).toHaveCount(0);
  });

  test('copy coffee invite puts the template on the clipboard', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('');
    await page.getByRole('button', { name: 'Copy coffee invite' }).click();
    await expect(page.locator('#copy-status')).toHaveText('Invite copied. Paste it into an email or message.');
    const text = await page.evaluate(() => navigator.clipboard.readText());
    expect(text).toContain('would like to grab a coffee in Perth');
    expect(text).toBe(await page.locator('#contact-template').textContent());
  });

  test('email draft link has a subject and body and no invented address', async ({ page }) => {
    await page.goto('');
    const href = await page.getByRole('link', { name: 'Draft in your email app' }).getAttribute('href');
    expect(href.startsWith('mailto:?subject=Coffee%20in%20Perth&body=')).toBe(true);
    await expect(page.getByRole('link', { name: 'Find me on GitHub' })).toHaveAttribute('href', 'https://github.com/JannesEster');
  });

  test('smooth scrolling is turned off for reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('');
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
  });
});

test.describe('CV', () => {
  test('print button opens the print dialog', async ({ page }) => {
    await page.addInitScript(() => {
      window.__printed = 0;
      window.print = () => {
        window.__printed += 1;
      };
    });
    await page.goto('cv/');
    await page.getByRole('button', { name: 'Print or save as PDF' }).click();
    expect(await page.evaluate(() => window.__printed)).toBe(1);
  });

  test('print view hides site chrome', async ({ page }) => {
    await page.goto('cv/');
    await page.emulateMedia({ media: 'print' });
    await expect(page.getByRole('button', { name: 'Print or save as PDF' })).toBeHidden();
    await expect(page.locator('.site-header')).toBeHidden();
    await expect(page.locator('.site-footer')).toBeHidden();
    await expect(page.locator('#cv-name')).toBeVisible();
  });

  test('prints to exactly two A4 pages', async ({ page }) => {
    await page.goto('cv/');
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
    const raw = pdf.toString('latin1');
    const pages = raw.match(/\/Type\s*\/Page(?!s)/g) ?? [];
    expect(pages.length).toBe(2);
    const box = raw.match(/\/MediaBox\s*\[\s*0 0 ([\d.]+) ([\d.]+)\s*\]/);
    expect(Math.round(Number(box[1]))).toBe(595);
    expect(Math.round(Number(box[2]))).toBe(842);
  });
});
