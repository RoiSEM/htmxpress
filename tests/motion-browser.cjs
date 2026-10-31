/* Developer-only. Uses real WordPress output plus a deterministic below-fold
 * heading fixture; never writes content to WordPress.
 * HTMXPRESS_PLAYWRIGHT=/path/to/playwright CHROME_PATH=/path/to/chrome \
 * node tests/motion-browser.cjs http://127.0.0.1:8086 /path/to/evidence
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.HTMXPRESS_PLAYWRIGHT || 'playwright');
const base = process.argv[2] || 'http://127.0.0.1:8086';
const out = process.argv[3];
const results = [];
const check = (name, condition) => { assert.ok(condition, name); results.push({name, passed:true}); };
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROME_PATH, headless:true});
  try {
    const context = await browser.newContext({viewport:{width:1200,height:900}});
    const page = await context.newPage();
    const errors=[];
    page.on('pageerror', e=>errors.push(e.message));
    await page.route(base + '/', async route => {
      const response=await route.fetch();
      const fixture='<div class="entry-content"><div style="height:1400px" aria-hidden="true"></div><h2 id="motion-fixture">Motion browser fixture</h2><p>Readable before and after animation.</p><div style="height:900px" aria-hidden="true"></div></div>';
      await route.fulfill({response, body:(await response.text()).replace('</main>',fixture+'</main>')});
    });
    await page.goto(base+'/',{waitUntil:'domcontentloaded'});
    await page.waitForTimeout(70);
    check('local Anime.js core available', await page.evaluate(()=>typeof window.HTMXPressAnime?.animate==='function'));
    const entrance=await page.locator('.site-branding').evaluate(el=>({transform:getComputedStyle(el).transform,opacity:getComputedStyle(el).opacity}));
    check('visible branding actually moves during entrance',entrance.transform!=='none' && entrance.opacity==='1');
    await page.locator('.site-branding a').first().focus();
    check('keyboard focus immediately stops movement',await page.locator('.site-branding').evaluate(el=>getComputedStyle(el).transform==='none'));
    check('main heading is never hidden or transformed',await page.locator('.entry-title').first().evaluate(el=>getComputedStyle(el).opacity==='1' && getComputedStyle(el).transform==='none'));
    check('below-fold content readable before reveal',await page.locator('#motion-fixture').evaluate(el=>getComputedStyle(el).opacity==='1' && getComputedStyle(el).transform==='none'));
    await page.waitForTimeout(900);
    check('entrance restores original inline styles',await page.locator('.site-branding').evaluate(el=>!el.style.transform && !el.style.opacity));
    await page.locator('#motion-fixture').scrollIntoViewIfNeeded();
    await page.waitForTimeout(80);
    const reveal=await page.locator('#motion-fixture').evaluate(el=>({transform:getComputedStyle(el).transform,opacity:Number(getComputedStyle(el).opacity)}));
    check('scroll reveal visibly animates',reveal.transform!=='none' && reveal.opacity>=0.65 && reveal.opacity<=1);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForTimeout(60);
    check('live reduced-motion change restores content',await page.locator('#motion-fixture').evaluate(el=>getComputedStyle(el).opacity==='1' && getComputedStyle(el).transform==='none'));
    check('reduced motion removes interaction class',await page.evaluate(()=>!document.documentElement.classList.contains('htmxpress-motion')));
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.waitForTimeout(80);
    check('motion can be re-enabled',await page.evaluate(()=>document.documentElement.classList.contains('htmxpress-motion')));
    await page.emulateMedia({media:'print'});
    await page.waitForTimeout(60);
    check('print disables motion',await page.evaluate(()=>!document.documentElement.classList.contains('htmxpress-motion')));
    await page.emulateMedia({media:'screen',reducedMotion:'no-preference'});
    await page.goto(base+'/',{waitUntil:'networkidle'});
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    check('skip link still focuses main',await page.evaluate(()=>document.activeElement.id==='primary'));
    const nav=page.locator('.main-navigation a').first();
    if(await nav.count()) {
      await nav.hover(); await page.waitForTimeout(220);
      check('navigation hover has motion',await nav.evaluate(el=>getComputedStyle(el).transform!=='none'));
    }
    for(const width of [360,390,768,1200]) {
      await page.setViewportSize({width,height:900});
      await page.goto(base+'/',{waitUntil:'networkidle'});
      check('no horizontal overflow at '+width,await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
    }
    // This is an observed frame sample, not a universal smoothness guarantee.
    const frames=await page.evaluate(async()=>{
      window.scrollTo(0,0);
      const gaps=[]; let previous;
      for(let i=0;i<120;i++) {
        const now=await new Promise(requestAnimationFrame);
        if(previous!==undefined) gaps.push(now-previous);
        previous=now; window.scrollBy(0,18);
      }
      gaps.sort((a,b)=>a-b);
      return {samples:gaps.length,median_ms:gaps[Math.floor(gaps.length/2)],p95_ms:gaps[Math.floor(gaps.length*.95)],max_ms:gaps[gaps.length-1]};
    });
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(base+'/',{waitUntil:'networkidle'});
    check('initial reduced motion is static',await page.locator('.site-branding').evaluate(el=>getComputedStyle(el).transform==='none'));
    await context.close();
    const failed=await browser.newContext();
    const fallback=await failed.newPage();
    await fallback.route('**/anime-core.min.js*',r=>r.abort());
    const fallbackErrors=[]; fallback.on('pageerror',e=>fallbackErrors.push(e.message));
    await fallback.goto(base+'/',{waitUntil:'networkidle'});
    check('missing engine leaves content visible',await fallback.locator('main').isVisible());
    check('missing engine does not throw',fallbackErrors.length===0);
    check('missing engine does not enable effects',await fallback.evaluate(()=>!document.documentElement.classList.contains('htmxpress-motion')));
    await failed.close();
    const unsupported=await browser.newContext();
    await unsupported.addInitScript(()=>{ window.IntersectionObserver=undefined; });
    const staticPage=await unsupported.newPage();
    await staticPage.goto(base+'/',{waitUntil:'networkidle'});
    check('unavailable observer leaves static readable page',await staticPage.locator('main').isVisible() && await staticPage.evaluate(()=>!document.documentElement.classList.contains('htmxpress-motion')));
    await unsupported.close();
    const noJS=await browser.newContext({javaScriptEnabled:false});
    const native=await noJS.newPage();
    // The homepage may be static; point this check at the real posts index.
    await native.goto(process.env.HTMXPRESS_BLOG_URL || base+'/',{waitUntil:'networkidle'});
    check('no-JavaScript content remains visible',await native.locator('main').isVisible());
    const nextPage=native.locator('nav.pagination a.next');
    const nextHref=await nextPage.getAttribute('href');
    await nextPage.click();
    await native.waitForURL(nextHref);
    check('no-JavaScript pagination works',native.url()===nextHref && (await native.locator('nav.pagination [aria-current="page"]').innerText()).trim().endsWith('2'));
    await noJS.close();
    check('no browser exceptions',errors.length===0);
    const report={passed:true,checks:results.length,results,errors,frames,browser:browser.version(),base};
    if(out) { fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'motion-browser.json'),JSON.stringify(report,null,2)); }
    console.log(JSON.stringify(report,null,2));
  } finally { await browser.close(); }
})().catch(error=>{ console.error(error); console.log(JSON.stringify({passed:false,results},null,2)); process.exitCode=1; });
