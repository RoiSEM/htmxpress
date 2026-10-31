/* Real Gutenberg block acceptance. Candidate CSS can be intercepted; all query
 * markup, links and Navigation behavior come from WordPress. No DB writes.
 */
const fs=require('node:fs');const path=require('node:path');
const {chromium}=require(process.env.HTMXPRESS_PLAYWRIGHT||'/Users/georgeandrews/.hermes/hermes-agent/node_modules/playwright');
const base=(process.argv[2]||'http://localhost/htmxpress-local').replace(/\/$/,'');const out=process.argv[3];
const pageUrl=base+'/theme-block-category/';const results=[];
const check=(group,name,pass,detail)=>results.push({group,name,passed:!!pass,detail:detail===undefined?null:detail});
async function candidate(p){if(!process.env.HTMXPRESS_USE_INSTALLED_CSS)await p.route('**/wp-content/themes/htmxpress/style.css*',r=>r.fulfill({contentType:'text/css',body:fs.readFileSync(path.join(__dirname,'..','style.css'),'utf8')}));}
(async()=>{if(out)fs.mkdirSync(out,{recursive:true});const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Users/georgeandrews/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell'});try{
for(const width of [320,390,768,1280]){
 const group='width-'+width;const ctx=await browser.newContext({viewport:{width,height:900},hasTouch:width<600,reducedMotion:'reduce'});const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));await candidate(p);await p.goto(pageUrl,{waitUntil:'domcontentloaded'});
 const pages=p.locator('.entry-content nav.wp-block-query-pagination');await pages.first().waitFor();check(group,'four independent pagination blocks present',await pages.count()===4);
 const measures=await pages.evaluateAll(es=>es.map(e=>{const box=e.getBoundingClientRect();return {left:box.left,right:box.right,targets:[...e.querySelectorAll('a')].map(a=>{const r=a.getBoundingClientRect();return {w:r.width,h:r.height,left:r.left,right:r.right};}),current:getComputedStyle(e.querySelector('[aria-current="page"]')).textDecorationLine,rule:getComputedStyle(e).borderTopWidth};}));
 check(group,'all pagination link targets >=44x44',measures.every(b=>b.targets.every(a=>a.w>=44&&a.h>=44)),measures);
 check(group,'all pagination controls fit viewport',measures.every(b=>b.left>=0&&b.right<=width&&b.targets.every(a=>a.left>=0&&a.right<=width)),measures);
 check(group,'current pages have understated underline',measures.every(b=>b.current.includes('underline')));
 check(group,'pagination separated by fine rule',measures.every(b=>parseFloat(b.rule)===1));
 check(group,'default pagination uses the centered responsive grid',await pages.evaluateAll(es=>es.every(e=>getComputedStyle(e).display==='grid')));
 const nav=p.locator('.entry-content nav.wp-block-navigation').first();check(group,'native navigation markup retained',await nav.count()===1&&await nav.locator('.wp-block-navigation-item__content').count()>0);
 if(width<600){
  const open=nav.locator('.wp-block-navigation__responsive-container-open');await open.click();
  await p.waitForFunction(()=>document.querySelector('.entry-content nav.wp-block-navigation .wp-block-navigation__responsive-container').classList.contains('is-menu-open'),null,{timeout:5000});
  check(group,'native mobile Navigation overlay opens',await nav.locator('.wp-block-navigation__responsive-container').evaluate(e=>e.classList.contains('is-menu-open')));
  const close=nav.locator('.wp-block-navigation__responsive-container-close');const box=await close.boundingBox();check(group,'mobile close button has44px target',box&&box.width>=44&&box.height>=44,box);
  const firstLink=await nav.locator('.wp-block-navigation-item__content').first().boundingBox();
  check(group,'mobile overlay content has comfortable side gutters',firstLink&&firstLink.x>=16&&firstLink.x+firstLink.width<=width-16,firstLink);
  if(out&&width===390)await p.screenshot({path:path.join(out,'navigation-mobile-open.png')});
  await close.click();check(group,'native mobile Navigation overlay closes',await nav.locator('.wp-block-navigation__responsive-container').evaluate(e=>!e.classList.contains('is-menu-open')));
 }else{
  const button=nav.locator('.wp-block-navigation-submenu__toggle').first();await button.click();
  await p.waitForFunction(()=>document.querySelector('.entry-content nav.wp-block-navigation .wp-block-navigation-submenu__toggle').getAttribute('aria-expanded')==='true',null,{timeout:5000});
  check(group,'native submenu disclosure still works',await button.getAttribute('aria-expanded')==='true');
  const box=await button.boundingBox();check(group,'submenu toggle has44px target',box&&box.width>=44&&box.height>=44,box);
  await p.mouse.move(1,1);
  await button.focus();await p.keyboard.press('Escape');
  await p.waitForFunction(()=>document.querySelector('.entry-content nav.wp-block-navigation .wp-block-navigation-submenu__toggle').getAttribute('aria-expanded')==='false',null,{timeout:5000});
  check(group,'Escape closes native submenu',await button.getAttribute('aria-expanded')==='false');
  await p.evaluate(()=>document.activeElement.blur());
  if(out&&width===1280)await nav.screenshot({path:path.join(out,'navigation-desktop.png')});
 }
 const link=pages.first().locator('a.page-numbers').first();await p.keyboard.press('Tab');await link.focus();const ring=await link.evaluate(e=>({style:getComputedStyle(e).outlineStyle,width:parseFloat(getComputedStyle(e).outlineWidth)}));check(group,'visible keyboard focus on page links',ring.style==='solid'&&ring.width>=2,ring);await p.evaluate(()=>document.activeElement.blur());
 if(out&&[390,1280].includes(width))await pages.first().screenshot({path:path.join(out,'pagination-'+width+'.png')});
 // Explicit author-style fixtures are DOM-only and never saved to WordPress.
 const authored=await p.evaluate(()=>{
  const nodes=[document.querySelector('.entry-content nav.wp-block-query-pagination'),document.querySelector('.entry-content nav.wp-block-navigation')];
  return nodes.map(e=>{e.classList.add('has-text-color','has-background');Object.assign(e.style,{color:'rgb(123,45,67)',backgroundColor:'rgb(245,232,204)',fontSize:'23px',fontFamily:'Georgia',padding:'18px'});const s=getComputedStyle(e);const a=e.querySelector('a');return {color:s.color,size:s.fontSize,family:s.fontFamily,padding:s.paddingTop,linkColor:getComputedStyle(a).color};});
 });
 check(group,'authored color and font size remain effective',authored.every(s=>s.color==='rgb(123, 45, 67)'&&s.size==='23px'&&s.family==='Georgia'&&s.padding==='18px'&&s.linkColor==='rgb(123, 45, 67)'),authored);
 const layout=await pages.first().evaluate(e=>{e.classList.add('is-content-justification-right');e.style.justifyContent='flex-end';return {display:getComputedStyle(e).display,justify:getComputedStyle(e).justifyContent};});check(group,'explicit editor alignment not replaced by default grid',layout.display==='flex'&&layout.justify==='flex-end',layout);
 check(group,'no browser exceptions',errors.length===0,errors);await ctx.close();
}
const ctx=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:'reduce'});const p=await ctx.newPage();await candidate(p);
for(let i=0;i<4;i++){
 await p.goto(pageUrl,{waitUntil:'domcontentloaded'});const groups=p.locator('.entry-content nav.wp-block-query-pagination');const target=groups.nth(i).locator('a.page-numbers').first();const raw=await target.getAttribute('href');const expected=new URL(raw,pageUrl);const key=[...expected.searchParams.keys()].find(k=>/^query-\d+-page$/.test(k));
 await target.click();await p.waitForURL(u=>u.searchParams.get(key)==='2');const current=await p.locator('.entry-content nav.wp-block-query-pagination').evaluateAll(es=>es.map(e=>e.querySelector('[aria-current="page"]').textContent.trim()));check('query-'+i,'numbered link navigates only its independent loop',current[i]==='2'&&current.filter(x=>x==='2').length===1&&p.url().includes(key+'=2'),{key,current,url:p.url()});
}
await p.goto(pageUrl,{waitUntil:'domcontentloaded'});const next=p.locator('.entry-content nav.wp-block-query-pagination').first().locator('.wp-block-query-pagination-next');await next.click();await p.waitForURL(u=>u.searchParams.get('query-0-page')==='2');check('next','native Next Page link preserves query routing',p.url().includes('query-0-page=2'));
await ctx.close();
const nojs=await browser.newContext({viewport:{width:390,height:844},javaScriptEnabled:false});const n=await nojs.newPage();await candidate(n);await n.goto(pageUrl,{waitUntil:'domcontentloaded'});
check('no-js','content Navigation links visible on mobile without JavaScript',await n.locator('.entry-content nav.wp-block-navigation .wp-block-navigation-item__content').evaluateAll(as=>as.length>0&&as.every(a=>a.getBoundingClientRect().height>0&&getComputedStyle(a).visibility==='visible')));
await n.locator('.entry-content nav.wp-block-query-pagination').first().locator('.wp-block-query-pagination-next').click();await n.waitForURL(u=>u.searchParams.get('query-0-page')==='2');check('no-js','Query Loop pagination works without JavaScript',await n.locator('.entry-content nav.wp-block-query-pagination').first().locator('[aria-current="page"]').innerText()==='2');await nojs.close();
}finally{await browser.close();}
const failed=results.filter(r=>!r.passed),report={passed:results.length-failed.length,failed:failed.length,results};if(out)fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2));console.log('Gutenberg blocks: passed '+report.passed+'/'+results.length);failed.forEach(r=>console.error(JSON.stringify(r)));if(failed.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
