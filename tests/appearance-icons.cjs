/* Actual WordPress icon disclosure, state, keyboard and fallback acceptance. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('/Users/georgeandrews/.hermes/hermes-agent/node_modules/playwright');
const out='/Users/georgeandrews/Documents/HTMXPress/appearance-icons-evidence';
const results=[];function check(name,pass,detail){results.push({name,passed:!!pass,detail});assert.ok(pass,name+' '+JSON.stringify(detail));}
const base='http://localhost/htmxpress-local/';
(async()=>{fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:'/Users/georgeandrews/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell'});
try{
 const ctx=await b.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce',colorScheme:'light'}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.goto(base);
 const toggle=p.getByRole('button',{name:'Change appearance',exact:true}),panel=p.locator('#htmxpress-appearance-panel');
 check('named icon trigger visible',await toggle.isVisible());check('native select no longer visible',!(await p.locator('#htmxpress-appearance').isVisible()));
 for(const [mode,label] of [['light','Light'],['dark','Dark'],['system','System']]){
  await toggle.focus();await p.keyboard.press('Enter');check(mode+' keyboard opens panel',await panel.isVisible());
  const button=panel.getByRole('button',{name:label,exact:true,includeHidden:true});await button.click();
  check(mode+' selection updates preference',await p.locator('html').getAttribute('data-htmxpress-appearance')===mode);
  check(mode+' checked state exposed',await button.getAttribute('aria-pressed')==='true');
  check(mode+' trigger icon matches preference',await toggle.locator('[data-appearance-icon="'+mode+'"]').isVisible());
  check(mode+' selection closes and returns focus',!(await panel.isVisible())&&await toggle.evaluate(e=>e===document.activeElement));
  await p.reload();check(mode+' preference persists',await p.locator('html').getAttribute('data-htmxpress-appearance')===mode);
 }
 await toggle.click();await p.keyboard.press('Escape');check('Escape restores trigger focus',!(await panel.isVisible())&&await toggle.evaluate(e=>e===document.activeElement));
 await toggle.click();await p.locator('.site-title').click();check('outside click closes',!(await panel.isVisible()));
 await toggle.click();await panel.getByRole('button',{name:'System',exact:true}).focus();await p.keyboard.press('Tab');check('Tab out closes panel',!(await panel.isVisible()));
 for(const mode of ['light','dark']){
  await toggle.click();await panel.getByRole('button',{name:mode==='light'?'Light':'Dark',exact:true}).click();
  for(const width of [320,390,980,1200,1201,1440]){
   await p.setViewportSize({width,height:900});const a=await toggle.boundingBox(),s=await p.locator('.search-toggle').boundingBox();
   check(mode+' '+width+' adjacent 44px controls',a.width>=44&&a.height>=44&&s.width>=44&&s.height>=44&&Math.abs(a.y-s.y)<2&&a.x-s.x-s.width>=0&&a.x-s.x-s.width<=9,{a,s});
   await toggle.click();const box=await panel.boundingBox();check(mode+' '+width+' panel fits',box.x>=0&&box.x+box.width<=width&&await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),box);
   if([390,1440].includes(width))await p.screenshot({path:path.join(out,mode+'-'+width+'-panel.png')});
   await p.keyboard.press('Escape');
  }
  await p.locator('.search-toggle').click();check(mode+' search dialog still opens',await p.locator('.search-dialog').isVisible());await p.keyboard.press('Escape');
 }
 await toggle.click();await panel.getByRole('button',{name:'System',exact:true}).click();await p.emulateMedia({colorScheme:'dark'});
 check('System tracks OS dark',await p.locator('body').evaluate(e=>{const probe=document.createElement('span');probe.style.color='var(--htmxpress-dark-background)';e.append(probe);const expected=getComputedStyle(probe).color;probe.remove();return getComputedStyle(e).backgroundColor===expected;}));
 const other=await ctx.newPage();await other.goto(base);await toggle.click();await panel.getByRole('button',{name:'Light',exact:true}).click();
 await other.waitForFunction(()=>document.documentElement.getAttribute('data-htmxpress-appearance')==='light');check('other tab icon synchronizes',await other.locator('[data-appearance-icon="light"]').isVisible());await other.close();
 await p.emulateMedia({media:'print'});check('print hides icon group',!(await toggle.isVisible()));await p.emulateMedia({media:'screen'});
 check('no page exceptions',errors.length===0,errors);await ctx.close();
 for(const scenario of ['no-js','blocked','storage-denied']){
  const c=await b.newContext({javaScriptEnabled:scenario!=='no-js',colorScheme:'dark',viewport:{width:390,height:900}}),q=await c.newPage();
  if(scenario==='blocked')await q.route('**/assets/js/appearance.js*',r=>r.abort());
  if(scenario==='storage-denied')await c.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw Error('denied');}});});
  await q.goto(base);const t=q.getByRole('button',{name:'Change appearance',exact:true});
  if(scenario==='storage-denied'){await t.click();await q.getByRole('button',{name:'Light',exact:true}).click();check('storage denied session selection works',await q.locator('html').getAttribute('data-htmxpress-appearance')==='light');}
  else check(scenario+' no dead visible control',!(await t.isVisible()));
  await c.close();
 }
}finally{await b.close();fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({passed:results.filter(r=>r.passed).length,failed:results.filter(r=>!r.passed).length,results},null,2));}
console.log('appearance icons: '+results.length+' assertions passed');})().catch(e=>{console.error(e);process.exitCode=1;});
