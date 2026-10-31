/* Responsive header acceptance against actual local WordPress. Source CSS and
 * navigation JS are intercepted unless HTMXPRESS_USE_INSTALLED_HEADER=1.
 * No WordPress menu, logo, content or settings are changed.
 */
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require(process.env.HTMXPRESS_PLAYWRIGHT || '/Users/georgeandrews/.hermes/hermes-agent/node_modules/playwright');
const base=(process.argv[2] || 'http://localhost/htmxpress-local').replace(/\/$/,'');
const out=process.argv[3];
const results=[];
const check=(group,name,passed,detail)=>results.push({group,name,passed:!!passed,detail:detail===undefined?null:detail});
async function candidate(page){
 if(process.env.HTMXPRESS_USE_INSTALLED_HEADER)return;
 await page.route('**/wp-content/themes/htmxpress/style.css*',r=>r.fulfill({contentType:'text/css',body:fs.readFileSync(path.join(__dirname,'..','style.css'),'utf8')}));
 await page.route('**/wp-content/themes/htmxpress/assets/js/navigation.js*',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(path.join(__dirname,'..','assets/js/navigation.js'),'utf8')}));
}
async function geometry(page){return page.evaluate(()=>{
 const rect=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {display:getComputedStyle(e).display,x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
 return {header:rect('#masthead'),branding:rect('.site-branding'),nav:rect('#site-navigation'),toggle:rect('.menu-toggle'),search:rect('.site-search'),searchButton:rect('.search-toggle'),scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth,topRows:[...document.querySelectorAll('#primary-menu > li > a')].map(e=>Math.round(e.getBoundingClientRect().top))};
});}
(async()=>{
 if(out)fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || '/Users/georgeandrews/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell'});
 try{
  const context=await browser.newContext({viewport:{width:980,height:900},reducedMotion:'reduce'});
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));await candidate(page);
  await page.goto(base+'/',{waitUntil:'load'});
  for(const width of [320,390,600,768,959,960,961,980,1024,1152,1199,1200,1201,1280,1350,1440,1920]){
   await page.setViewportSize({width,height:900});
   const g=await geometry(page),compact=width<=1200,group='width-'+width;
   check(group,'correct compact/full navigation mode',(await page.locator('.menu-toggle').isVisible())===compact,g);
   check(group,'search remains inside header/viewport',g.search.x>=0&&g.search.right<=width&&g.search.bottom<=g.header.bottom,g);
   check(group,'no horizontal overflow',g.scroll<=g.client,g);
   check(group,'header controls share a row',compact?Math.abs(g.toggle.y-g.search.y)<2:Math.abs((g.nav.y+g.nav.height/2)-(g.search.y+g.search.height/2))<2,g);
   check(group,'touch controls retain 44px targets',g.searchButton.width>=44&&g.searchButton.height>=44&&(!compact||(g.toggle.width>=44&&g.toggle.height>=44)),g);
   if(!compact)check(group,'all desktop menu links stay on one row',new Set(g.topRows).size===1,g.topRows);
   if(out&&[390,980,1200,1201,1440].includes(width))await page.locator('#masthead').screenshot({path:path.join(out,'header-'+width+'.png')});
  }
  await page.setViewportSize({width:980,height:900});await page.locator('.menu-toggle').click();
  check('interaction','compact panel opens at narrow desktop width',await page.locator('.menu-panel').isVisible());
  const toggle=page.locator('#primary-menu .submenu-toggle').first();await toggle.click();
  check('interaction','compact submenu opens',await toggle.getAttribute('aria-expanded')==='true');
  await page.keyboard.press('Escape');check('interaction','Escape closes the submenu',await toggle.getAttribute('aria-expanded')==='false');
  await page.setViewportSize({width:1300,height:900});
  await page.waitForFunction(()=>document.querySelector('.menu-toggle').getAttribute('aria-expanded')==='false',null,{timeout:1000});
  check('interaction','resize to desktop resets mobile disclosure',await page.locator('.menu-toggle').getAttribute('aria-expanded')==='false'&&!(await page.locator('.menu-toggle').isVisible()));
  const desk=page.locator('#primary-menu > li.menu-item-has-children > .submenu-toggle').first();await desk.click();
  check('interaction','desktop dropdown opens',await desk.getAttribute('aria-expanded')==='true');
  await page.setViewportSize({width:1200,height:900});
  await page.waitForFunction(()=>!document.querySelector('#site-navigation').classList.contains('is-open')&&document.querySelectorAll('#primary-menu li.is-open').length===0,null,{timeout:1000});
  check('interaction','resize to compact closes dropdown and hides panel',await desk.getAttribute('aria-expanded')==='false'&&!(await page.locator('.menu-panel').isVisible()));
  await page.locator('.search-toggle').click();check('interaction','search remains usable in compact desktop mode',await page.locator('.search-dialog').isVisible());await page.keyboard.press('Escape');
  // Layout-only fixture: a deliberately long site title; never persisted.
  await page.locator('.site-title a').evaluate(e=>{e.textContent='An intentionally long example organization and publication title';});
  for(const width of [320,980,1280]){
   await page.setViewportSize({width,height:900});const g=await geometry(page);
   check('long-title-fixture-'+width,'long title cannot push Search out of header',g.scroll<=g.client&&g.search.right<=width&&g.search.x>=g.branding.right,g);
  }
  check('console','no browser exceptions',errors.length===0,errors);
  await context.close();
  for(const mode of ['no-js','scripts-blocked']){
   const ctx=await browser.newContext({viewport:{width:980,height:900},javaScriptEnabled:mode!=='no-js'});const p=await ctx.newPage();await candidate(p);
   if(mode==='scripts-blocked'){
    await p.unroute('**/wp-content/themes/htmxpress/assets/js/navigation.js*');
    await p.route('**/wp-content/themes/htmxpress/assets/js/navigation.js*',r=>r.abort());
    await p.route('**/wp-content/themes/htmxpress/assets/js/search.js*',r=>r.abort());
   }
   await p.goto(base+'/',{waitUntil:'load'});
   check(mode,'all native menu links remain visible',await p.locator('#primary-menu a').evaluateAll(as=>as.length>0&&as.every(a=>a.getBoundingClientRect().height>0)));
   check(mode,'standard search remains visible',await p.locator('.site-search .search-field').isVisible());
   check(mode,'no horizontal overflow',await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
   await ctx.close();
  }
 }finally{await browser.close();}
 const failed=results.filter(r=>!r.passed);const report={passed:results.length-failed.length,failed:failed.length,results};
 if(out)fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2));
 console.log('responsive header: passed '+report.passed+'/'+results.length);failed.forEach(r=>console.error(JSON.stringify(r)));if(failed.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
