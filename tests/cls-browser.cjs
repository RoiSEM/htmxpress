/* Developer-only CLS measurement + regression on the REAL PHP-rendered page.
 * Read-only. Fresh, logged-out Chromium context per run (cold cache).
 * layout-shift entries are recorded via addInitScript BEFORE navigation
 * (hadRecentInput excluded) and scored with CLS session windows
 * (gap > 1s or window > 5s starts a new window; CLS = max window sum).
 *
 * HTMXPRESS_PLAYWRIGHT=... CHROME_PATH=... node tests/cls-browser.cjs \
 *   http://localhost/htmxpress-local/lorem-ipsum/ /path/to/evidence [--measure-only]
 * Scenarios: desktop-1280 x3 (normal), desktop-1280 with theme scripts delayed
 * 1500ms (diagnostic, route interception), mobile 390, mobile 320, JS off.
 * Acceptance: every scenario CLS <= 0.1 and header controls usable.
 */
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.HTMXPRESS_PLAYWRIGHT || 'playwright');

const url = process.argv[2] || 'http://localhost/htmxpress-local/lorem-ipsum/';
const out = process.argv[3];
const measureOnly = process.argv.includes('--measure-only');
const LIMIT = 0.1;

function sessionCls(entries) {
  let max = 0, cur = 0, start = 0, last = 0;
  for (const e of entries) {
    if (cur && (e.startTime - last > 1000 || e.startTime - start > 5000)) { cur = 0; }
    if (!cur) start = e.startTime;
    cur += e.value; last = e.startTime;
    if (cur > max) max = cur;
  }
  return max;
}
const observer = () => {
  window.__ls = [];
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) {
      if (e.hadRecentInput) continue;
      window.__ls.push({ value: e.value, startTime: e.startTime, sources: (e.sources || []).map((s) => ({ node: s.node ? (s.node.nodeName + (s.node.id ? '#' + s.node.id : '') + (s.node.className && typeof s.node.className === 'string' ? '.' + s.node.className.trim().split(/\s+/).join('.') : '')) : null, prev: s.previousRect && { x: s.previousRect.x, y: s.previousRect.y, w: s.previousRect.width, h: s.previousRect.height }, cur: s.currentRect && { x: s.currentRect.x, y: s.currentRect.y, w: s.currentRect.width, h: s.currentRect.height } })) });
    }
  }).observe({ type: 'layout-shift', buffered: true });
  window.__boxes = [];
  const snap = (label) => {
    const b = (sel) => { const el = document.querySelector(sel); if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; };
    window.__boxes.push({ label, t: Math.round(performance.now()), header: b('#masthead'), logo: b('.custom-logo, .site-title'), nav: b('#site-navigation'), search: b('.site-search'), main: b('#primary') });
  };
  document.addEventListener('readystatechange', () => snap('readystate-' + document.readyState));
  requestAnimationFrame(() => snap('first-raf'));
  window.addEventListener('load', () => snap('load'));
};

async function run(browser, name, opts, delayScripts) {
  const ctx = await browser.newContext(opts);
  await ctx.addInitScript(observer);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  if (delayScripts) {
    await page.route(/\/themes\/htmxpress\/assets\/js\/(navigation|search|motion)\.js/, async (route) => { await new Promise((r) => setTimeout(r, delayScripts)); route.continue(); });
  }
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout((delayScripts || 0) + 2500);
  const data = await page.evaluate(() => ({ entries: window.__ls || [], boxes: window.__boxes || [], logoHtml: (document.querySelector('.site-branding') || {}).outerHTML || null }));
  data.boxes.push(await page.evaluate(() => { const b = (sel) => { const el = document.querySelector(sel); if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; }; return { label: 'settled', header: b('#masthead'), logo: b('.custom-logo, .site-title'), nav: b('#site-navigation'), search: b('.site-search'), main: b('#primary') }; }));
  const cls = sessionCls(data.entries);
  const raw = data.entries.reduce((a, e) => a + e.value, 0);
  let usable = null;
  if (opts.javaScriptEnabled !== false) {
    usable = await page.evaluate(() => !!document.querySelector('.search-toggle') && (!document.querySelector('#site-navigation') || document.querySelector('#site-navigation').classList.contains('is-enhanced')));
  } else {
    usable = await page.evaluate(() => { const f = document.querySelector('#masthead form[role="search"] input[name="s"]'); return !!f && f.offsetParent !== null && [...document.querySelectorAll('#site-navigation a')].every((a) => a.offsetParent !== null); });
  }
  if (out) await page.screenshot({ path: path.join(out, name + '.png'), clip: { x: 0, y: 0, width: opts.viewport.width, height: Math.min(400, opts.viewport.height) } });
  await ctx.close();
  return { name, cls: +cls.toFixed(4), rawSum: +raw.toFixed(4), entries: data.entries, boxes: data.boxes, usable, errors, logoHtml: data.logoHtml };
}

(async () => {
  if (out) fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
  const desktop = { viewport: { width: 1350, height: 940 } };
  const runs = [];
  try {
    for (let i = 1; i <= 3; i++) runs.push(await run(browser, `desktop-1350-normal-${i}`, desktop));
    runs.push(await run(browser, 'desktop-1350-scripts-delayed-1500ms', desktop, 1500));
    runs.push(await run(browser, 'mobile-390-normal', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }));
    runs.push(await run(browser, 'mobile-320-normal', { viewport: { width: 320, height: 700 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }));
    runs.push(await run(browser, 'mobile-390-scripts-delayed-1500ms', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, 1500));
    runs.push(await run(browser, 'desktop-1350-js-off', { ...desktop, javaScriptEnabled: false }));
    // Script failure: theme nav/search scripts blocked -> head flag must be removed at load
    // and the full no-JS fallback (all links + visible search form) must be usable.
    {
      const ctx = await browser.newContext(desktop);
      const page = await ctx.newPage();
      await page.route(/\/themes\/htmxpress\/assets\/js\/(navigation|search)\.js/, (route) => route.abort());
      await page.goto(url, { waitUntil: 'load' });
      await page.waitForTimeout(300);
      const usable = await page.evaluate(() => { const f = document.querySelector('#masthead form[role="search"] input[name="s"]'); return !document.documentElement.classList.contains('htmxpress-js') && !!f && f.offsetParent !== null && [...document.querySelectorAll('#site-navigation a')].every((a) => a.offsetParent !== null); });
      if (out) await page.screenshot({ path: path.join(out, 'desktop-1350-scripts-blocked-fallback.png'), clip: { x: 0, y: 0, width: 1350, height: 400 } });
      await ctx.close();
      runs.push({ name: 'desktop-1350-scripts-blocked-fallback (usability only; CLS not scored)', cls: 0, rawSum: 0, entries: [], boxes: [], usable, errors: [] });
    }
    // Menu still works after the CLS change (desktop dropdown + Escape; mobile Menu disclosure).
    {
      const ctx = await browser.newContext(desktop);
      const page = await ctx.newPage();
      await page.goto(url, { waitUntil: 'load' });
      const t = page.locator('#site-navigation .menu > li.menu-item-has-children > .submenu-toggle').first();
      let usable = (await t.count()) === 1;
      if (usable) {
        await t.click();
        const sub = page.locator('#site-navigation .menu > li.menu-item-has-children').first().locator(':scope > .sub-menu');
        usable = (await sub.isVisible()) && (await t.getAttribute('aria-expanded')) === 'true';
        if (out) { await page.waitForTimeout(250); await page.screenshot({ path: path.join(out, 'desktop-1350-dropdown-open.png'), clip: { x: 0, y: 0, width: 1350, height: 500 } }); }
        await t.focus(); await page.keyboard.press('Escape');
        usable = usable && !(await sub.isVisible());
      }
      await ctx.close();
      const m = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
      const mp = await m.newPage();
      await mp.goto(url, { waitUntil: 'load' });
      const mt = mp.locator('#site-navigation .menu-toggle');
      if ((await mt.count()) === 1) {
        await mt.tap();
        usable = usable && (await mp.locator('#site-navigation ul.menu').isVisible()) && (await mt.boundingBox()).height >= 44;
        if (out) await mp.screenshot({ path: path.join(out, 'mobile-390-menu-open.png'), clip: { x: 0, y: 0, width: 390, height: 600 } });
      } else usable = false;
      await m.close();
      runs.push({ name: 'menu-function (desktop dropdown click+Escape, mobile Menu tap; CLS not scored)', cls: 0, rawSum: 0, entries: [], boxes: [], usable, errors: [] });
    }
  } finally { await browser.close(); }
  const summary = { run_at: new Date().toISOString(), url, scoring: 'CLS session windows (max window; gap>1s or >5s splits), hadRecentInput excluded; rawSum also reported', limit: LIMIT, runs: runs.map(({ name, cls, rawSum, usable, errors, entries }) => ({ name, cls, rawSum, usable, errors, shifts: entries.length, topSources: [...new Set(entries.flatMap((e) => e.sources.map((s) => s.node)))].slice(0, 6) })) };
  if (out) { fs.writeFileSync(path.join(out, 'cls-summary.json'), JSON.stringify(summary, null, 2)); fs.writeFileSync(path.join(out, 'cls-raw.json'), JSON.stringify(runs, null, 2)); }
  for (const r of summary.runs) console.log(`${r.cls <= LIMIT && r.usable && !r.errors.length ? 'PASS' : 'FAIL'} ${r.name} CLS=${r.cls} raw=${r.rawSum} shifts=${r.shifts} usable=${r.usable} sources=${r.topSources.join(' | ')}`);
  console.log('logo markup:', (runs[0].logoHtml || '').slice(0, 400));
  const ok = summary.runs.every((r) => r.cls <= LIMIT && r.usable && !r.errors.length);
  console.log(`cls browser: ${summary.runs.filter((r) => r.cls <= LIMIT && r.usable && !r.errors.length).length}/${summary.runs.length} scenarios within CLS <= ${LIMIT} and usable`);
  process.exit(measureOnly || ok ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
