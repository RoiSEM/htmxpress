/* Developer-only pagination acceptance against REAL PHP-rendered WordPress.
 * Read-only: never changes posts, menus, or settings.
 * HTMXPRESS_PLAYWRIGHT=/path/to/playwright CHROME_PATH=/path/to/chrome \
 * node tests/pagination-browser.cjs http://localhost/htmxpress-local /path/to/evidence
 * Optional: HTMXPRESS_BLOG_PATH=/blog/ HTMXPRESS_ARCHIVE_PATH=/category/classic/
 *           HTMXPRESS_SEARCH_MANY=post HTMXPRESS_SEARCH_ONE="Hello world"
 */
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.HTMXPRESS_PLAYWRIGHT || 'playwright');

const base = (process.argv[2] || 'http://localhost/htmxpress-local').replace(/\/$/, '');
const out = process.argv[3];
const BLOG = process.env.HTMXPRESS_BLOG_PATH || '/blog/';
const ARCHIVE = process.env.HTMXPRESS_ARCHIVE_PATH || '/category/classic/';
const MANY = process.env.HTMXPRESS_SEARCH_MANY || 'post';
const ONE = process.env.HTMXPRESS_SEARCH_ONE || 'Hello world';
const P = 'nav.pagination';
const results = [];
const check = (group, name, pass, detail) => results.push({ group, name, pass: !!pass, detail: detail === undefined ? null : detail });
const noOverflow = (page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

async function load(ctx, url, errors) {
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') errors.push(url + ': ' + m.text()); });
  page.on('pageerror', (e) => errors.push(url + ': ' + e));
  await page.goto(base + url, { waitUntil: 'load' });
  return page;
}
async function clip(page, name) {
  if (!out) return;
  const nav = page.locator(P);
  if (!(await nav.count())) return;
  await nav.scrollIntoViewIfNeeded();
  await page.waitForTimeout(150);
  const b = await nav.boundingBox();
  const vw = page.viewportSize().width;
  await page.screenshot({ path: path.join(out, name + '.png'), clip: { x: 0, y: Math.max(0, b.y - 140), width: vw, height: Math.min(b.height + 220, 700) } });
}

(async () => {
  if (out) fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
  const errors = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });

    // ---- Slice 1: numbered pagination with current page on blog page 1 ----
    let G = 'blog-first';
    let page = await load(ctx, BLOG, errors);
    const cur = page.locator(`${P} .page-numbers.current[aria-current="page"]`);
    check(G, 'numbered pagination marks current page with aria-current', (await cur.count()) === 1 && (await cur.innerText()).trim().replace(/\D/g, '') === '1', await cur.count());
    check(G, 'nav has accessible label', !!(await page.locator(P).getAttribute('aria-label')), await page.locator(P).getAttribute('aria-label'));
    check(G, 'no Previous link on first page', (await page.locator(`${P} a.prev`).count()) === 0);
    check(G, 'Next link present', (await page.locator(`${P} a.next`).count()) === 1);
    const nums = await page.locator(`${P} .page-numbers:not(.prev):not(.next):not(.dots)`).allInnerTexts();
    const last = Math.max(...nums.map((t) => parseInt(t.replace(/\D/g, ''), 10)).filter(Boolean));
    check(G, 'last page number shown with ellipsis gap', last > 3 && (await page.locator(`${P} .dots`).count()) >= 1, { nums, last });
    const ring = await page.locator(`${P} a.page-numbers`).first().evaluate((el) => { el.focus(); const s = getComputedStyle(el); return [s.outlineStyle, parseFloat(s.outlineWidth)]; });
    check(G, 'visible focus outline on page link', ring[0] === 'solid' && ring[1] >= 2, ring);
    await clip(page, 'desktop-1280-blog-first');
    await page.locator(`${P} a.page-numbers`, { hasText: /^\s*(Page\s*)?2\s*$/ }).first().click();
    await page.waitForLoadState('load');
    check(G, 'clicking 2 navigates to real /page/2/ route', /\/page\/2\/?$/.test(page.url()), page.url());

    // ---- Slice 2: middle and last ----
    G = 'blog-middle';
    const mid = Math.ceil(last / 2);
    page = await load(ctx, `${BLOG}page/${mid}/`, errors);
    check(G, 'middle page has Previous and Next', (await page.locator(`${P} a.prev`).count()) === 1 && (await page.locator(`${P} a.next`).count()) === 1);
    check(G, 'middle page shows first and last numbers', (await page.locator(`${P} a.page-numbers`, { hasText: new RegExp(`^\\s*(Page\\s*)?1\\s*$`) }).count()) === 1 && (await page.locator(`${P} a.page-numbers`, { hasText: new RegExp(`^\\s*(Page\\s*)?${last}\\s*$`) }).count()) === 1);
    check(G, 'middle page has ellipses on both sides', (await page.locator(`${P} .dots`).count()) === 2);
    await clip(page, 'desktop-1280-blog-middle');
    await page.locator(`${P} a.prev`).click(); await page.waitForLoadState('load');
    check(G, 'Previous navigates back one page', new RegExp(`/page/${mid - 1}/?$`).test(page.url()) || (mid - 1 === 1 && page.url().endsWith(BLOG)), page.url());
    G = 'blog-last';
    page = await load(ctx, `${BLOG}page/${last}/`, errors);
    check(G, 'last page: no Next, current = last', (await page.locator(`${P} a.next`).count()) === 0 && (await page.locator(`${P} .current`).innerText()).replace(/\D/g, '') === String(last));
    await clip(page, 'desktop-1280-blog-last');

    // ---- Slice 3: category archive + search keep routes and query ----
    G = 'category-archive';
    page = await load(ctx, ARCHIVE, errors);
    const ahref = await page.locator(`${P} a.next`).getAttribute('href');
    check(G, 'archive Next keeps category route', ahref && ahref.includes(ARCHIVE.replace(/\/$/, '') + '/page/2'), ahref);
    G = 'search';
    page = await load(ctx, `/?s=${encodeURIComponent(MANY)}`, errors);
    const shrefs = await page.locator(`${P} a.page-numbers`).evaluateAll((as) => as.map((a) => a.href));
    check(G, 'all search page links preserve the search term', shrefs.length > 0 && shrefs.every((h) => new URL(h).searchParams.get('s') === MANY), shrefs.slice(0, 3));
    await page.locator(`${P} a.next`).click(); await page.waitForLoadState('load');
    check(G, 'search Next lands on page 2 with term kept', /\/page\/2\//.test(page.url()) && new URL(page.url()).searchParams.get('s') === MANY, page.url());
    await clip(page, 'desktop-1280-search-page2');
    G = 'single-page';
    page = await load(ctx, `/?s=${encodeURIComponent(ONE)}`, errors);
    check(G, 'one-page result renders no pagination', (await page.locator(`${P}, .posts-navigation`).count()) === 0);
    await ctx.close();

    // ---- Slice 4: responsive, targets, no-JS ----
    for (const w of [320, 390, 1280]) {
      G = `viewport-${w}`;
      const c = await browser.newContext({ viewport: { width: w, height: 800 }, hasTouch: w < 900, isMobile: w < 900 });
      const pg = await load(c, `${BLOG}page/${mid}/`, errors);
      check(G, 'no horizontal overflow', await noOverflow(pg));
      const small = await pg.locator(`${P} a, ${P} .current`).evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { t: e.textContent.trim(), w: Math.round(r.width), h: Math.round(r.height), r: Math.round(r.right) }; }).filter((r) => r.w < 44 || r.h < 44));
      check(G, 'pagination targets >= 44x44', small.length === 0, small);
      const right = await pg.locator(`${P} a, ${P} .current`).evaluateAll((els) => Math.max(...els.map((e) => e.getBoundingClientRect().right)));
      check(G, 'controls inside viewport', right <= w, right);
      if (w < 900) {
        await Promise.all([pg.waitForURL(new RegExp(`/page/${mid + 1}/?$`), { timeout: 10000 }).catch(() => {}), pg.locator(`${P} a.next`).tap()]);
        check(G, 'tap Next navigates', new RegExp(`/page/${mid + 1}/?$`).test(pg.url()), pg.url());
        await pg.goto(`${base}${BLOG}page/${mid}/`, { waitUntil: 'load' });
      }
      await clip(pg, `viewport-${w}-blog-middle`);
      await c.close();
    }
    G = 'no-js';
    const nj = await browser.newContext({ viewport: { width: 390, height: 800 }, javaScriptEnabled: false });
    const np = await nj.newPage();
    await np.goto(base + BLOG, { waitUntil: 'load' });
    await np.locator(`${P} a.next`).click(); await np.waitForLoadState('load');
    check(G, 'Next works without JavaScript', /\/page\/2\/?$/.test(np.url()), np.url());
    check(G, 'current page marked without JavaScript', (await np.locator(`${P} [aria-current="page"]`).count()) === 1);
    await nj.close();
    check('console', 'no console errors on any visited page', errors.length === 0, errors);
  } finally {
    await browser.close();
  }
  const passed = results.filter((r) => r.pass).length;
  const summary = { run_at: new Date().toISOString(), base, BLOG, ARCHIVE, MANY, ONE, passed, failed: results.length - passed, total: results.length, results };
  if (out) fs.writeFileSync(path.join(out, 'pagination-browser.json'), JSON.stringify(summary, null, 2));
  console.log(`pagination browser: passed ${passed}/${results.length}`);
  results.filter((r) => !r.pass).forEach((r) => console.log('FAIL', r.group, '-', r.name, JSON.stringify(r.detail)));
  process.exit(passed === results.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
