/* Actual WP frontend + core editor block-validation acceptance. No saved page edits. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');const {chromium}=require('/Users/georgeandrews/.hermes/hermes-agent/node_modules/playwright');
const site='/Users/georgeandrews/Projects/htmxpress-local',base='http://localhost/htmxpress-local/',out='/Users/georgeandrews/Documents/HTMXPress/hero-patterns-evidence';
const wp=code=>execFileSync('/Applications/MAMP/bin/php/php8.2.0/bin/php',['/opt/homebrew/bin/wp','--path='+site,'eval',code],{encoding:'utf8'}).trim();
const mu=path.join(site,'wp-content/mu-plugins/htmxpress-hero-test.php');const results=[];
function check(name,pass,detail){results.push({name,passed:!!pass,detail});assert.ok(pass,name+' '+JSON.stringify(detail));}
(async()=>{assert.ok(!fs.existsSync(mu));fs.mkdirSync(out,{recursive:true});
const before=wp('echo wp_json_encode(array(get_theme_mods(),get_option("page_on_front"),get_option("show_on_front"),get_option("nav_menu_options")));');
fs.writeFileSync(mu,`<?php
if(isset($_GET['htmxpress_hero_test'])){
 $kind=$_GET['htmxpress_hero_test'];
 add_action('wp',function()use($kind){if(!is_page())return;$p=get_queried_object();
 $registry=WP_Block_Patterns_Registry::get_instance();$pattern=$registry->get_registered('htmxpress/hero-'.$kind);
 if($pattern){$p->post_content=$pattern['content'];}
 if($kind==='custom'){$p->post_content='<!-- wp:group {"className":"hero hero--editorial"} --><div class="wp-block-group hero hero--editorial"><!-- wp:heading {"level":1,"className":"hero__title"} --><h1 class="wp-block-heading hero__title">A custom hero title</h1><!-- /wp:heading --></div><!-- /wp:group -->';}
 if($kind==='empty'||$kind==='standard'){$p->post_content='<p>Ordinary content with no H1.</p>';}
 if($kind==='protected'){$p->post_password='fixture';$p->post_content='<h1>Do not expose this protected heading</h1>';}
 },1);
 add_filter('template_include',function($file)use($kind){return is_page()?locate_template($kind==='standard'?'page.php':'template-hero.php'):$file;},99);
}
`);
const browser=await chromium.launch({executablePath:'/Users/georgeandrews/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell'});
try{
 const ctx=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'}),page=await ctx.newPage(),editor=await ctx.newPage(),errors=[],editorFixtureErrors=[];page.on('pageerror',e=>errors.push(e.message));editor.on('pageerror',e=>editorFixtureErrors.push(e.message));
 await page.goto(base);
 const baseline=await page.evaluate(()=>({title:document.querySelector('main h1')?.textContent,entryTitles:document.querySelectorAll('.entry-header h1.entry-title').length,heroes:document.querySelectorAll('.hero').length}));
 const patterns=JSON.parse(wp("$r=WP_Block_Patterns_Registry::get_instance();$p=array();foreach(array('text-led','split','centered') as $s){$p[$s]=$r->get_registered('htmxpress/hero-'.$s)['content'];}echo wp_json_encode($p);"));
 const core=JSON.parse(wp("ob_start();wp_print_scripts(array('wp-block-library'));echo wp_json_encode(ob_get_clean());"));
 await editor.goto(base);await editor.setContent('<script>window.__startupRejections=[];window.addEventListener("unhandledrejection",function(e){window.__startupRejections.push(e.reason);});</script>'+core);await editor.waitForFunction(()=>window.wp&&wp.blockLibrary&&wp.blocks);
 await editor.evaluate(()=>{if(!wp.blocks.getBlockType('core/group'))wp.blockLibrary.registerCoreBlocks();});
 for(const [slug,content]of Object.entries(patterns)){
  const validity=await editor.evaluate(content=>{const all=[];function walk(blocks){for(const b of blocks){all.push({name:b.name,valid:b.isValid,issues:b.validationIssues});walk(b.innerBlocks);}}walk(wp.blocks.parse(content));return all;},content);
  check(slug+' all blocks valid in actual core editor',validity.length>0&&validity.every(b=>b.valid),validity);
  check(slug+' uses only core blocks',validity.every(b=>b.name.startsWith('core/')));
 }
 console.log('Isolated core editor-library fixture startup exceptions (not frontend): '+JSON.stringify({messages:editorFixtureErrors,rejections:await editor.evaluate(()=>window.__startupRejections)}));
 await editor.close();
 for(const slug of ['text-led','split','centered']){
  await page.goto(base+'?htmxpress_hero_test='+slug);
  check(slug+' renders exactly one main H1',await page.locator('main h1').count()===1);
  check(slug+' title uses actual page title',(await page.locator('.hero__title').textContent()).trim()==='Front Page');
  check(slug+' no extra automatic entry title',await page.locator('.entry-header .entry-title').count()===0);
  check(slug+' native button blocks present',await page.locator('.hero .wp-block-button').count()===2);
  for(const mode of ['light','dark']){
   const t=page.getByRole('button',{name:'Change appearance',exact:true});await t.click();await page.locator('.appearance-switcher__panel').getByRole('button',{name:mode==='light'?'Light':'Dark',exact:true}).click();
   for(const width of [320,390,768,782,1200,1440]){
    await page.setViewportSize({width,height:1000});
    check(slug+' '+mode+' '+width+' fits viewport',await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if(width===390||width===1440)await page.screenshot({path:path.join(out,slug+'-'+mode+'-'+width+'.png')});
   }
  }
  if(slug==='centered')check('centered title and actions align',await page.locator('.hero__title').evaluate(e=>getComputedStyle(e).textAlign==='center')&&await page.locator('.hero__actions').evaluate(e=>getComputedStyle(e).justifyContent==='center'));
  if(slug==='split'){
   await page.setViewportSize({width:390,height:1000});const copy=await page.locator('.hero__copy').boundingBox(),image=await page.locator('.hero__media').boundingBox();
   check('split stacks image beneath copy on mobile',image.y>=copy.y+copy.height-1,{copy,image});
   check('local placeholder loads',await page.locator('.hero__media img').evaluate(e=>e.complete&&e.naturalWidth>0));
   check('placeholder reserves intrinsic dimensions',await page.locator('.hero__media img').evaluate(e=>e.getAttribute('width')==='800'&&e.getAttribute('height')==='720'));
  }
 }
 await page.goto(base+'?htmxpress_hero_test=text-led');
 const authored=await page.locator('.hero').evaluate(e=>{e.style.color='rgb(123, 45, 67)';e.style.fontFamily='Georgia';e.style.fontSize='24px';const title=e.querySelector('.hero__title'),description=e.querySelector('.hero__description');return {family:getComputedStyle(title).fontFamily,color:getComputedStyle(description).color};});
 check('authored hero-group text color and family remain authoritative',authored.family==='Georgia'&&authored.color==='rgb(123, 45, 67)',authored);
 await page.goto(base+'?htmxpress_hero_test=custom');check('custom heading replaces page title',await page.locator('main h1').count()===1&&(await page.locator('main h1').textContent())==='A custom hero title');
 await page.goto(base+'?htmxpress_hero_test=standard');check('normal page template retains automatic title',await page.locator('.entry-header h1.entry-title').count()===1&&await page.locator('.hero').count()===0);
 await page.goto(base+'?htmxpress_hero_test=empty');check('hero template without an H1 keeps normal page title',await page.locator('main h1.entry-title').count()===1);
 await page.goto(base+'?htmxpress_hero_test=protected');check('protected content not exposed',!(await page.locator('main').textContent()).includes('Do not expose this protected heading')&&await page.locator('form.post-password-form').count()===1);
 await page.goto(base);check('existing page rendering unchanged',JSON.stringify(await page.evaluate(()=>({title:document.querySelector('main h1')?.textContent,entryTitles:document.querySelectorAll('.entry-header h1.entry-title').length,heroes:document.querySelectorAll('.hero').length})))===JSON.stringify(baseline));
 check('no browser exceptions',errors.length===0,errors);await ctx.close();
 const nj=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:1000}}),p=await nj.newPage();await p.goto(base+'?htmxpress_hero_test=centered');check('hero content works without JavaScript',await p.locator('main h1').count()===1&&await p.locator('.hero__description').isVisible());await nj.close();
}finally{await browser.close();if(fs.existsSync(mu))fs.unlinkSync(mu);check('original settings unchanged',before===wp('echo wp_json_encode(array(get_theme_mods(),get_option("page_on_front"),get_option("show_on_front"),get_option("nav_menu_options")));'));fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({passed:results.filter(r=>r.passed).length,failed:results.filter(r=>!r.passed).length,results},null,2));}
console.log('hero patterns: '+results.length+' assertions passed');})().catch(e=>{console.error(e);process.exitCode=1;});
