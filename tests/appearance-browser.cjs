/* Real WordPress acceptance; reversible settings and request-scoped child fixture. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {chromium} = require(process.env.HTMXPRESS_PLAYWRIGHT || '/Users/georgeandrews/.hermes/hermes-agent/node_modules/playwright');
const base = process.argv[2] || 'http://localhost/htmxpress-local/';
const out = process.argv[3] || '/Users/georgeandrews/Documents/HTMXPress/appearance-evidence';
const site = process.env.HTMXPRESS_WP_PATH || '/Users/georgeandrews/Projects/htmxpress-local';
const wp = code => execFileSync('/Applications/MAMP/bin/php/php8.2.0/bin/php',['/opt/homebrew/bin/wp','--path='+site,'eval',code],{encoding:'utf8'}).trim();
const results=[];
function check(name,passed,detail){results.push({name,passed:!!passed,detail});assert.ok(passed,name+' '+JSON.stringify(detail));}
async function bg(page){return page.locator('body').evaluate(e=>getComputedStyle(e).backgroundColor);}
const child=path.join(site,'wp-content/themes/htmxpress-appearance-test');
const mu=path.join(site,'wp-content/mu-plugins/htmxpress-appearance-test.php');
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 assert.ok(!fs.existsSync(child)&&!fs.existsSync(mu),'fixture paths must not overwrite existing files');
 const before=wp('echo wp_json_encode(get_theme_mods());');
 const encoded=Buffer.from(before).toString('base64');
 const childBefore=wp("echo wp_json_encode(get_option('theme_mods_htmxpress-appearance-test'));");
 const childEncoded=Buffer.from(childBefore).toString('base64');
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || '/Users/georgeandrews/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell'});
 try {
  wp("set_theme_mod('htmxpress_appearance_default','system');set_theme_mod('htmxpress_appearance_switching',true);foreach(htmxpress_appearance_palette() as $token=>$definition){foreach(array('light','dark') as $mode){remove_theme_mod('htmxpress_'.$mode.'_'.str_replace('-','_',$token));}}");
  const context=await browser.newContext({viewport:{width:1440,height:900},colorScheme:'light',reducedMotion:'reduce'});
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base);const control=page.getByLabel('Appearance',{exact:true});
  check('labelled native appearance selector',await control.count()===1);
  check('system starts light',await bg(page)==='rgb(255, 255, 255)');
  await page.emulateMedia({colorScheme:'dark'});
  check('system tracks OS changes live',await bg(page)==='rgb(16, 24, 32)');
  await control.selectOption('light',{force:true});check('explicit light overrides dark OS',await bg(page)==='rgb(255, 255, 255)');
  await control.selectOption('dark',{force:true});await page.reload();
  check('visitor dark choice persists on reload',(await bg(page))==='rgb(16, 24, 32)'&&await control.inputValue()==='dark');
  const other=await context.newPage();await other.goto(base);await control.selectOption('light',{force:true});
  await other.waitForFunction(()=>document.querySelector('#htmxpress-appearance').value==='light');
  check('choice synchronizes across tabs',await bg(other)==='rgb(255, 255, 255)');await other.close();
  for(const mode of ['light','dark']){
   await control.selectOption(mode,{force:true});
   for(const width of [320,390,768,980,1200,1201,1440]){
    await page.setViewportSize({width,height:900});
    const g=await page.getByRole('button',{name:'Change appearance',exact:true}).boundingBox();
    check(mode+' '+width+' control and page fit',g.width>=44&&g.height>=44&&g.x>=0&&g.x+g.width<=width&&await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),g);
   }
   await page.setViewportSize({width:1440,height:900});
   await page.screenshot({path:path.join(out,mode+'-desktop.png')});
   await page.setViewportSize({width:390,height:900});
   await page.locator('.menu-toggle').click();
   await page.screenshot({path:path.join(out,mode+'-mobile-menu.png')});
   await page.locator('.menu-toggle').click();
   await page.locator('.search-toggle').click();
   const surface=await page.locator('.search-dialog').evaluate(e=>getComputedStyle(e).backgroundColor);
   check(mode+' search uses shared palette',surface===(mode==='dark'?'rgb(24, 35, 46)':'rgb(255, 255, 255)'),surface);
   await page.screenshot({path:path.join(out,mode+'-mobile-search.png')});await page.keyboard.press('Escape');
  }
  await page.setViewportSize({width:1440,height:900});
  await control.selectOption('dark',{force:true});await page.emulateMedia({media:'print'});
  check('print uses light palette',await bg(page)==='rgb(255, 255, 255)');
  check('print hides appearance control',!(await control.isVisible()));await page.emulateMedia({media:'screen'});
  await control.selectOption('system',{force:true});await page.emulateMedia({colorScheme:'dark'});
  const node=await page.evaluate(()=>{
   const sample=document.createElement('div');sample.className='entry-content';sample.innerHTML='<p style="color:rgb(123, 45, 67);background-color:rgb(250, 240, 230)">Authored block</p>';document.querySelector('main').append(sample);const p=sample.firstChild,s=getComputedStyle(p);return {color:s.color,background:s.backgroundColor};
  });check('authored content colors preserved',node.color==='rgb(123, 45, 67)'&&node.background==='rgb(250, 240, 230)',node);
  wp("set_theme_mod('htmxpress_dark_background','#142536');set_theme_mod('htmxpress_dark_accent','#ffe099');");
  await page.reload();check('saved Customizer background reaches actual CSS',await bg(page)==='rgb(20, 37, 54)');
  check('saved accent is shared by component tokens',await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--htmxpress-color-accent').trim())==='#ffe099');
  wp("set_theme_mod('htmxpress_appearance_switching',false);set_theme_mod('htmxpress_appearance_default','light');");
  await page.evaluate(()=>localStorage.setItem('htmxpress-appearance','dark'));await page.reload();
  check('disabled switch absent and saved visitor choice ignored',await control.count()===0&&await bg(page)==='rgb(255, 255, 255)');
  wp("set_theme_mod('htmxpress_appearance_switching',true);set_theme_mod('htmxpress_appearance_default','system');");
  // A real child stylesheet loaded through WordPress, scoped to this test URL only.
  fs.mkdirSync(child);fs.writeFileSync(path.join(child,'style.css'),'/*\nTheme Name: Appearance acceptance fixture\nTemplate: htmxpress\nVersion: 9.7.3\n*/\n:root {--htmxpress-light-background:#faf4e8;--htmxpress-dark-background:#211a29;--htmxpress-dark-accent:#f1bfff;}\n');
  fs.mkdirSync(path.dirname(mu),{recursive:true});
  fs.writeFileSync(mu,"<?php\nif (isset($_GET['htmxpress_appearance_fixture']) && $_GET['htmxpress_appearance_fixture']==='child') {add_filter('pre_option_stylesheet',function(){return 'htmxpress-appearance-test';});add_filter('pre_option_template',function(){return 'htmxpress';});add_filter('pre_option_theme_mods_htmxpress-appearance-test',function(){return isset($_GET['palette']) ? array('htmxpress_dark_background'=>'#342211') : array();});}\n");
  await page.goto(base+'?htmxpress_appearance_fixture=child');
  check('real child stylesheet independently versioned',await page.locator('#htmxpress-child-style-css').getAttribute('href').then(s=>s.includes('9.7.3')));
  await page.getByLabel('Appearance',{exact:true}).selectOption('dark',{force:true});
  check('child dark palette overrides without replacing switcher',await bg(page)==='rgb(33, 26, 41)',await page.evaluate(()=>({background:getComputedStyle(document.body).backgroundColor,inline:[...document.querySelectorAll('style[id*="htmxpress"]')].map(e=>e.textContent)})));
  await page.getByLabel('Appearance',{exact:true}).selectOption('light',{force:true});
  check('child light palette inherited by real parent templates',await bg(page)==='rgb(250, 244, 232)');
  check('parent stylesheet keeps its own version',await page.locator('#htmxpress-style-css').getAttribute('href').then(s=>s.includes('0.1.2')));
  await page.goto(base+'?htmxpress_appearance_fixture=child&palette=custom');
  await page.getByLabel('Appearance',{exact:true}).selectOption('dark',{force:true});
  check('owner saved color overrides child default',await bg(page)==='rgb(52, 34, 17)');
  check('no browser exceptions',errors.length===0,errors);await context.close();
  for(const scenario of ['no-js','storage-denied','appearance-script-blocked','invalid-storage']){
   const ctx=await browser.newContext({viewport:{width:390,height:900},javaScriptEnabled:scenario!=='no-js',colorScheme:'dark'});const p=await ctx.newPage();
   if(scenario==='storage-denied')await ctx.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('Storage denied');}});});
   if(scenario==='invalid-storage')await ctx.addInitScript(()=>localStorage.setItem('htmxpress-appearance','invalid'));
   if(scenario==='appearance-script-blocked')await p.route('**/assets/js/appearance.js*',r=>r.abort());
   const es=[];p.on('pageerror',e=>es.push(e.message));await p.goto(base);
   check(scenario+' honors system palette without exceptions',await bg(p)==='rgb(20, 37, 54)'&&es.length===0,es);
   if(['no-js','appearance-script-blocked'].includes(scenario))check(scenario+' has no dead visible selector',!(await p.getByLabel('Appearance',{exact:true}).isVisible()));
   if(scenario==='storage-denied'){await p.getByLabel('Appearance',{exact:true}).selectOption('light',{force:true});check('storage denied still allows session switching',await bg(p)==='rgb(255, 255, 255)');}
   await ctx.close();
  }
  wp("set_theme_mod('htmxpress_appearance_switching',false);set_theme_mod('htmxpress_appearance_default','dark');");
  const nojs=await browser.newContext({javaScriptEnabled:false,colorScheme:'light'});const p=await nojs.newPage();await p.goto(base);
  check('fixed owner dark works without JS on a light OS',await bg(p)==='rgb(20, 37, 54)');await nojs.close();
 } finally {
  await browser.close();
  wp("$v=json_decode(base64_decode('"+encoded+"'),true);if(false===$v){remove_theme_mods();}else{update_option('theme_mods_'.get_option('stylesheet'),$v);}");
  if(fs.existsSync(mu))fs.unlinkSync(mu);if(fs.existsSync(child))fs.rmSync(child,{recursive:true});
  wp("$v=json_decode(base64_decode('"+childEncoded+"'),true);if(false===$v){delete_option('theme_mods_htmxpress-appearance-test');}else{update_option('theme_mods_htmxpress-appearance-test',$v);}");
  check('child fixture settings restored exactly',wp("echo wp_json_encode(get_option('theme_mods_htmxpress-appearance-test'));")===childBefore);
  check('original theme settings restored exactly',wp('echo wp_json_encode(get_theme_mods());')===before);
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({passed:results.filter(r=>r.passed).length,failed:results.filter(r=>!r.passed).length,results},null,2));
 }
 console.log('appearance browser: '+results.length+' assertions passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
