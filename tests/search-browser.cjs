/* Developer-only command-palette search acceptance against REAL PHP-rendered WordPress.
 * Read-only: never changes posts, menus, or settings. Loading/empty/error states use
 * Playwright route interception and are labelled "[intercepted]"; they are NOT real API results.
 * HTMXPRESS_PLAYWRIGHT=/path/to/playwright CHROME_PATH=/path/to/chrome \
 * node tests/search-browser.cjs http://localhost/htmxpress-local /path/to/evidence
 * Optional: HTMXPRESS_SEARCH_QUERY=hello  HTMXPRESS_SEARCH_EXPECT="Hello world!"
 */
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.HTMXPRESS_PLAYWRIGHT || 'playwright');

const base = (process.argv[2] || 'http://localhost/htmxpress-local').replace(/\/$/, '');
const out = process.argv[3];
const Q = process.env.HTMXPRESS_SEARCH_QUERY || 'hello';
const EXPECT = process.env.HTMXPRESS_SEARCH_EXPECT || 'Hello world!';
const results = [];
const check = (group, name, pass, detail) => results.push({ group, name, pass: !!pass, detail: detail === undefined ? null : detail });
const noOverflow = (page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
const TOGGLE = '.search-toggle';
const DIALOG = 'dialog.search-dialog';
const INPUT = `${DIALOG} input[role="combobox"]`;
const OPTION = `${DIALOG} [role="option"]`;

async function open(browser, opts, errors, restLog) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  if (restLog) page.on('request', (r) => { if (/wp\/v2\/search|rest_route=/.test(r.url())) restLog.push(r.url()); });
  await page.goto(base + '/', { waitUntil: 'load' });
  return { ctx, page };
}
const shot = async (page, name) => { if (out) { await page.waitForTimeout(250); await page.screenshot({ path: path.join(out, name + '.png') }); } };

(async () => {
  if (out) fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
  const errors = [];
  try {
    // ---- Slice 1: open, real results, keyboard, close/focus ----
    let G = 'desktop-real-search';
    const restLog = [];
    let { ctx, page } = await open(browser, { viewport: { width: 1280, height: 860 } }, errors, restLog);
    const toggle = page.locator(TOGGLE);
    check(G, 'header Search control present', (await toggle.count()) === 1 && (await toggle.isVisible()));
    // ---- Trigger refinement: icon-only control with Search + shortcut tooltip ----
    {
      const T = 'desktop-trigger';
      const TIP = `.site-search [role="tooltip"]`;
      check(T, 'accessible name is exactly "Search"', (await page.getByRole('button', { name: 'Search', exact: true }).count()) === 1);
      const tb0 = await toggle.boundingBox();
      check(T, 'icon-only: square-ish 44-52px control, no visible text label', tb0.width >= 44 && tb0.height >= 44 && tb0.width <= 52 && (await page.locator(`${TOGGLE} .search-toggle-label`).evaluate((el) => el.getBoundingClientRect().width <= 1)), tb0);
      check(T, 'no visible shortcut badge in the header', (await page.locator(`${TOGGLE} kbd:visible`).count()) === 0);
      check(T, 'tooltip hidden at rest', (await page.locator(TIP).count()) === 1 && !(await page.locator(TIP).isVisible()));
      const tipText = (await page.locator(TIP).textContent() || '').trim();
      check(T, 'tooltip text = Search + platform shortcut', /Search/.test(tipText) && /(⌘K|Ctrl\+K)/.test(tipText), tipText);
      check(T, 'tooltip linked by aria-describedby; aria-keyshortcuts set', (await toggle.getAttribute('aria-describedby')) === (await page.locator(TIP).getAttribute('id')) && /^(Meta|Control)\+K$/.test(await toggle.getAttribute('aria-keyshortcuts') || ''));
      await toggle.hover(); await page.waitForTimeout(200);
      const tipBox = await page.locator(TIP).boundingBox();
      check(T, 'accessible name stays exactly "Search" while tooltip is shown', (await page.getByRole('button', { name: 'Search', exact: true }).count()) === 1);
      check(T, 'tooltip visible on hover and inside viewport', (await page.locator(TIP).isVisible()) && tipBox && tipBox.x >= 0 && tipBox.x + tipBox.width <= 1280, tipBox);
      if (out) await page.screenshot({ path: path.join(out, 'desktop-1280-trigger-hover.png'), clip: { x: 0, y: 0, width: 1280, height: 200 } });
      await page.mouse.move(640, 600); await page.waitForTimeout(200);
      check(T, 'tooltip hides when pointer leaves', !(await page.locator(TIP).isVisible()));
      // keyboard focus: Tab until the toggle is focused (real :focus-visible)
      await page.locator('body').click({ position: { x: 5, y: 400 } });
      for (let i = 0; i < 60 && !(await toggle.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press('Tab');
      await page.waitForTimeout(200);
      check(T, 'tooltip visible on keyboard focus', (await toggle.evaluate((el) => el === document.activeElement)) && (await page.locator(TIP).isVisible()));
      await page.keyboard.press('Escape'); await page.waitForTimeout(150);
      check(T, 'Escape dismisses tooltip while focus stays on the control', !(await page.locator(TIP).isVisible()) && (await toggle.evaluate((el) => el === document.activeElement)));
      await page.mouse.move(640, 600);
      await page.evaluate(() => document.activeElement.blur());
    }
    await page.waitForTimeout(400);
    check(G, 'no search request before opening', restLog.length === 0, restLog);
    await toggle.click();
    check(G, 'dialog opens as modal', await page.locator(DIALOG).evaluate((d) => d.open && d.matches(':modal')));
    check(G, 'input focused on open', await page.locator(INPUT).evaluate((el) => el === document.activeElement));
    check(G, 'no request on open before typing', restLog.length === 0, restLog);
    await page.locator(INPUT).fill('h');
    await page.waitForTimeout(500);
    check(G, 'below minimum length: no request, hint shown', restLog.length === 0 && /\d/.test(await page.locator(`${DIALOG} [role="status"]`).innerText()), await page.locator(`${DIALOG} [role="status"]`).innerText());
    await page.locator(INPUT).fill(Q);
    await page.locator(OPTION).first().waitFor({ timeout: 8000 });
    const titles = await page.locator(`${OPTION} .search-result-title`).allInnerTexts();
    check(G, 'real REST titles rendered', titles.some((t) => t.trim() === EXPECT), titles);
    check(G, 'type label shown for each result', (await page.locator(`${OPTION} .search-result-type`).count()) === titles.length && titles.length > 0);
    check(G, 'results bounded', titles.length <= 8, titles.length);
    const input = page.locator(INPUT);
    check(G, 'combobox wiring', (await input.getAttribute('aria-controls')) === (await page.locator(`${DIALOG} [role="listbox"]`).getAttribute('id')) && (await input.getAttribute('aria-expanded')) === 'true');
    await page.keyboard.press('ArrowDown');
    const act1 = await input.getAttribute('aria-activedescendant');
    check(G, 'ArrowDown sets active option, focus stays in input', !!act1 && (await page.locator(`#${act1}`).getAttribute('aria-selected')) === 'true' && (await input.evaluate((el) => el === document.activeElement)), act1);
    await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowUp');
    check(G, 'ArrowUp moves back', (await input.getAttribute('aria-activedescendant')) === act1);
    const vh = await page.locator(`${DIALOG} a.search-view-all`).getAttribute('href');
    check(G, 'View all link is the normal search URL with encoded query', !!vh && new URL(vh, base).searchParams.get('s') === Q && new URL(vh, base).pathname.startsWith(new URL(base).pathname), vh);
    await shot(page, 'desktop-1280-results');
    await page.keyboard.press('Escape');
    check(G, 'Escape closes dialog (even with text in the search field)', !(await page.locator(DIALOG).evaluate((d) => d.open)));
    check(G, 'focus returns to Search control', await toggle.evaluate((el) => el === document.activeElement));
    // Keep later checks independent of an Escape failure (the failure above is still recorded).
    await page.locator(DIALOG).evaluate((d) => d.open && d.close());
    // close button + backdrop
    await toggle.click();
    await page.locator(`${DIALOG} .search-close`).click();
    check(G, 'Close button closes', !(await page.locator(DIALOG).evaluate((d) => d.open)));
    await toggle.click();
    await page.mouse.click(10, 840);
    check(G, 'backdrop click closes', !(await page.locator(DIALOG).evaluate((d) => d.open)));
    // shortcut must not hijack typing in inputs
    await page.keyboard.press('Control+k');
    check(G, 'Ctrl+K opens when not editing', await page.locator(DIALOG).evaluate((d) => d.open));
    await page.keyboard.press('Escape');
    // Enter on active result navigates to real URL
    await toggle.click();
    await page.locator(INPUT).fill(Q);
    await page.locator(OPTION).first().waitFor();
    const idx = titles.findIndex((t) => t.trim() === EXPECT);
    for (let i = 0; i <= idx; i++) await page.keyboard.press('ArrowDown');
    const expectUrl = await page.locator(`${OPTION}[aria-selected="true"]`).getAttribute('data-url');
    await Promise.all([page.waitForURL((u) => u.href === expectUrl, { timeout: 10000 }).catch(() => {}), page.keyboard.press('Enter')]);
    check(G, 'Enter on active result navigates to its real URL', page.url() === expectUrl && (await page.locator('h1, .entry-title').first().innerText()).includes(EXPECT.replace(/!$/, '')), page.url());
    // Enter without active option submits normal search
    await page.goto(base + '/', { waitUntil: 'load' });
    await page.locator(TOGGLE).click();
    await page.locator(INPUT).fill('block category');
    await Promise.all([page.waitForURL(/[?&]s=/, { timeout: 10000 }).catch(() => {}), page.keyboard.press('Enter')]);
    check(G, 'Enter with no active result submits normal WordPress search', new URL(page.url()).searchParams.get('s') === 'block category' && (await page.locator('nav.pagination, main article').count()) > 0, page.url());
    await ctx.close();

    // ---- Slice 2: intercepted states ----
    G = 'intercepted-states';
    ({ ctx, page } = await open(browser, { viewport: { width: 1280, height: 860 } }, errors));
    let mode = 'slow';
    await page.route(/wp\/v2\/search|rest_route=%2Fwp%2Fv2%2Fsearch/, async (route) => {
      if (mode === 'slow') { await new Promise((r) => setTimeout(r, 1500)); return route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }).catch(() => {}); }
      if (mode === 'empty') return route.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
      if (mode === 'error') return route.fulfill({ status: 500, contentType: 'application/json', body: '{"code":"x"}' });
      if (mode === 'evil') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{ id: 1, title: '<img src=x onerror=window.__pwned=1>[intercepted]', url: 'javascript:alert(1)', type: 'post', subtype: 'post' }, { id: 2, title: 'Offsite [intercepted]', url: 'https://example.com/x', type: 'post', subtype: 'post' }, { id: 3, title: 'Safe &amp; sound [intercepted]', url: base + '/hello-world/', type: 'post', subtype: 'post' }]) });
    });
    await page.locator(TOGGLE).click();
    await page.locator(INPUT).fill('slowq');
    await page.waitForTimeout(600);
    check(G, '[intercepted] loading state visible', /search/i.test(await page.locator(`${DIALOG} [role="status"]`).innerText()) && (await page.locator(DIALOG).getAttribute('aria-busy')) === 'true', await page.locator(`${DIALOG} [role="status"]`).innerText());
    mode = 'empty';
    await page.locator(INPUT).fill('emptyq');
    await page.waitForTimeout(2000);
    const emptyText = await page.locator(`${DIALOG} [role="status"]`).innerText();
    check(G, '[intercepted] empty state + stale slow response ignored', emptyText.includes('emptyq') && (await page.locator(OPTION).count()) === 0, emptyText);
    mode = 'error';
    await page.locator(INPUT).fill('errq');
    await page.waitForTimeout(800);
    const errText = await page.locator(`${DIALOG} [role="status"]`).innerText();
    check(G, '[intercepted] error state offers full search', errText.length > 0 && new URL(await page.locator(`${DIALOG} a.search-view-all`).getAttribute('href'), base).searchParams.get('s') === 'errq' && (await page.locator(`${DIALOG} a.search-view-all`).isVisible()), errText);
    await shot(page, 'desktop-1280-error-intercepted');
    mode = 'evil';
    await page.locator(INPUT).fill('evilq');
    await page.waitForTimeout(800);
    const evil = await page.locator(`${OPTION} .search-result-title`).allInnerTexts();
    check(G, '[intercepted] titles rendered as text, unsafe/offsite URLs dropped, entities decoded', evil.length === 1 && evil[0].startsWith('Safe & sound') && !(await page.evaluate(() => window.__pwned)) && (await page.locator(`${DIALOG} img`).count()) === 0, evil);
    await ctx.close();

    // ---- Slice 2b: stale response arriving while the next query is still debouncing ----
    G = 'intercepted-stale';
    ({ ctx, page } = await open(browser, { viewport: { width: 1280, height: 860 } }, errors));
    let releaseA;
    const heldA = new Promise((r) => { releaseA = r; });
    let sentA = false;
    await page.route(/wp\/v2\/search|rest_route=%2Fwp%2Fv2%2Fsearch/, async (route) => {
      const s = new URL(route.request().url()).searchParams.get('search');
      if (s === 'staleaa') { sentA = true; await heldA; return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{ id: 9, title: 'Stale A [intercepted]', url: base + '/hello-world/', type: 'post', subtype: 'post' }]) }).catch(() => {}); }
      await new Promise((r) => setTimeout(r, 3000));
      return route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }).catch(() => {});
    });
    await page.locator(TOGGLE).click();
    await page.locator(INPUT).fill('staleaa');
    for (let i = 0; i < 40 && !sentA; i++) await page.waitForTimeout(25);
    await page.locator(INPUT).fill('staleab'); // new query: its debounce timer is now pending
    releaseA(); // old response arrives inside the new query's debounce window
    await page.waitForTimeout(120);
    check(G, '[intercepted] old response never renders after the query changed', sentA && (await page.locator(OPTION).count()) === 0, { sentA, options: await page.locator(`${OPTION} .search-result-title`).allInnerTexts() });
    await ctx.close();

    // ---- Slice 2c: browsers without native dialog keep the plain header form ----
    G = 'no-dialog-fallback';
    {
      const c = await browser.newContext({ viewport: { width: 1280, height: 860 } });
      await c.addInitScript(() => { delete HTMLDialogElement.prototype.showModal; });
      const p = await c.newPage();
      await p.goto(base + '/', { waitUntil: 'load' });
      check(G, 'no palette trigger; standard header search form stays visible', (await p.locator(TOGGLE).count()) === 0 && (await p.locator('#masthead form[role="search"] input[name="s"]').isVisible()));
      await c.close();
    }

    // ---- Slice 3: responsive + no-JS ----
    for (const w of [320, 390, 1280]) {
      G = `viewport-${w}`;
      const mob = w < 900;
      ({ ctx, page } = await open(browser, { viewport: { width: w, height: 800 }, hasTouch: mob, isMobile: mob, deviceScaleFactor: mob ? 2 : 1 }, errors));
      check(G, 'no horizontal overflow (closed)', await noOverflow(page));
      const tb = await page.locator(TOGGLE).boundingBox();
      check(G, 'same icon-only control at this width (44-52px square-ish)', tb && tb.width <= 52 && tb.height >= 44);
      check(G, 'Search control >= 44x44 and inside viewport', tb && tb.width >= 44 && tb.height >= 44 && tb.x + tb.width <= w, tb);
      if (mob) await page.locator(TOGGLE).tap(); else await page.locator(TOGGLE).click();
      await page.locator(INPUT).fill(Q);
      await page.locator(OPTION).first().waitFor({ timeout: 8000 });
      const db = await page.locator(`${DIALOG}`).boundingBox();
      check(G, 'dialog fits viewport', db.x >= 0 && db.x + db.width <= w, db);
      const cb = await page.locator(`${DIALOG} .search-close`).boundingBox();
      const ob = await page.locator(OPTION).first().boundingBox();
      check(G, 'close + result targets >= 44px tall', cb.height >= 44 && cb.width >= 44 && ob.height >= 44, { cb, ob });
      check(G, 'no horizontal overflow (open)', await noOverflow(page));
      if (mob) {
        const u = await page.locator(OPTION).first().getAttribute('data-url');
        await Promise.all([page.waitForURL((x) => x.href === u, { timeout: 10000 }).catch(() => {}), page.locator(OPTION).first().tap()]);
        check(G, 'tap result navigates to real URL', page.url() === u, page.url());
      } else {
        await shot(page, `viewport-${w}-open`);
      }
      await ctx.close();
    }
    {
      G = 'mobile-shot';
      ({ ctx, page } = await open(browser, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }, errors));
      await shot(page, 'mobile-390-header');
      await page.locator(TOGGLE).tap();
      await page.locator(INPUT).fill(Q);
      await page.locator(OPTION).first().waitFor();
      await page.keyboard.press('ArrowDown');
      await shot(page, 'mobile-390-results');
      await ctx.close();
    }
    {
      G = 'reduced-motion';
      ({ ctx, page } = await open(browser, { viewport: { width: 1280, height: 860 }, reducedMotion: 'reduce' }, errors));
      await page.locator(TOGGLE).click();
      check(G, 'no dialog animation with reduced motion', (await page.locator(DIALOG).evaluate((d) => getComputedStyle(d).animationName)) === 'none');
      await ctx.close();
    }
    for (const w of [390, 1280]) {
      G = `no-js-${w}`;
      const c = await browser.newContext({ viewport: { width: w, height: 800 }, javaScriptEnabled: false });
      const p = await c.newPage();
      await p.goto(base + '/', { waitUntil: 'load' });
      const field = p.locator('#masthead form[role="search"] input[name="s"]');
      check(G, 'visible standard search form in header', (await field.count()) === 1 && (await field.isVisible()));
      check(G, 'no horizontal overflow', await noOverflow(p));
      await field.fill('block category');
      await Promise.all([p.waitForURL(/[?&]s=/), field.press('Enter')]);
      check(G, 'standard search submits and lands on results', new URL(p.url()).searchParams.get('s') === 'block category' && (await p.locator('main article').count()) > 0, p.url());
      if (w === 390 && out) await p.goto(base + '/', { waitUntil: 'load' }), await p.screenshot({ path: path.join(out, 'no-js-390-header.png') });
      await c.close();
    }
    check('console', 'no console errors (intercepted 500 excluded)', errors.filter((e) => !/500/.test(e)).length === 0, errors);
  } finally {
    await browser.close();
  }
  const passed = results.filter((r) => r.pass).length;
  const summary = { run_at: new Date().toISOString(), base, query: Q, expect: EXPECT, passed, failed: results.length - passed, total: results.length, results };
  if (out) fs.writeFileSync(path.join(out, 'search-browser.json'), JSON.stringify(summary, null, 2));
  console.log(`search browser: passed ${passed}/${results.length}`);
  results.filter((r) => !r.pass).forEach((r) => console.log('FAIL', r.group, '-', r.name, JSON.stringify(r.detail)));
  process.exit(passed === results.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
