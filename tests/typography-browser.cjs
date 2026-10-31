/* Real WordPress font acceptance; reversible owner/child fixtures. */
const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');
const {execFileSync}=require('node:child_process');
const {chromium}=require(process.env.HTMXPRESS_PLAYWRIGHT||'/Users/georgeandrews/.hermes/hermes-agent/node_modules/playwright');
const site=process.env.HTMXPRESS_WP_PATH||'/Users/georgeandrews/Projects/htmxpress-local';
const base=process.argv[2]||'http://localhost/htmxpress-local/';
const out=process.argv[3]||'/Users/georgeandrews/Documents/HTMXPress/typography-evidence';
const wp=code=>execFileSync('/Applications/MAMP/bin/php/php8.2.0/bin/php',['/opt/homebrew/bin/wp','--path='+site,'eval',code],{encoding:'utf8'}).trim();
const results=[];function check(name,passed,detail){results.push({name,passed:!!passed,detail});assert.ok(passed,name+' '+JSON.stringify(detail));}
const family=(page,selector)=>page.locator(selector).first().evaluate(e=>getComputedStyle(e).fontFamily);
const child=path.join(site,'wp-content/themes/htmxpress-typography-test');
const mu=path.join(site,'wp-content/mu-plugins/htmxpress-typography-test.php');
(async()=>{
 fs.mkdirSync(out,{recursive:true});assert.ok(!fs.existsSync(child)&&!fs.existsSync(mu),'fixture paths must be free');
 const before=wp('echo wp_json_encode(get_theme_mods());'),encoded=Buffer.from(before).toString('base64');
 const childBefore=wp("echo wp_json_encode(get_option('theme_mods_htmxpress-typography-test'));"),childEncoded=Buffer.from(childBefore).toString('base64');
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Users/georgeandrews/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell'});
 try{
  wp("set_theme_mod('htmxpress_font_body','serif');set_theme_mod('htmxpress_font_heading','monospace');set_theme_mod('htmxpress_font_navigation','classic-sans');");
  const ctx=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'}),page=await ctx.newPage(),errors=[],fontRequests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.resourceType()==='font')fontRequests.push(r.url());});
  await page.goto(base);
  check('body choice reaches actual page',(await family(page,'body')).startsWith('Georgia'));
  check('heading choice reaches site title',(await family(page,'.site-title')).startsWith('ui-monospace'));
  check('heading choice reaches article heading',(await family(page,'.entry-title')).startsWith('ui-monospace'));
  check('navigation choice reaches menu',(await family(page,'#primary-menu a')).startsWith('Arial'));
  check('appearance control uses interface family',(await family(page,'#htmxpress-appearance')).startsWith('Arial'));
  await page.locator('.search-toggle').click();check('interface choice reaches search dialog',(await family(page,'.search-dialog')).startsWith('Arial'));await page.keyboard.press('Escape');
  const authored=await page.evaluate(()=>{
   const sample=document.createElement('section');sample.className='entry-content';sample.innerHTML='<h2 style="font-family:Verdana;font-size:23px">Authored heading</h2><div style="font-family:Courier"><h3>Inherited authored heading</h3><nav class="wp-block-navigation">Authored navigation</nav></div><pre><code>const code = 1;</code></pre>';document.querySelector('main').append(sample);
   const get=s=>getComputedStyle(sample.querySelector(s)).fontFamily;return {direct:get('h2'),inherited:get('h3'),nav:get('nav'),size:getComputedStyle(sample.querySelector('h2')).fontSize,code:get('code')};
  });
  check('authored heading family and size preserved',authored.direct==='Verdana'&&authored.size==='23px',authored);
  check('authored group font inherited by heading and Navigation',authored.inherited==='Courier'&&authored.nav==='Courier',authored);
  check('code remains monospace',authored.code.includes('monospace'),authored.code);
  await page.goto(base+'?p=1');check('interface choice reaches comment form',(await family(page,'#commentform')).startsWith('Arial'));
  // Each preset is exercised as all three roles, including narrow/header boundary widths.
  for(const [preset,prefix] of [['system-sans','system-ui'],['humanist-sans','"Avenir Next"'],['classic-sans','Arial'],['serif','Georgia'],['monospace','ui-monospace']]){
   wp("foreach(array('body','heading','navigation') as $role){set_theme_mod('htmxpress_font_'.$role,'"+preset+"');}");
   await page.goto(base);
   check(preset+' applies all three roles',(await family(page,'body')).startsWith(prefix)&&(await family(page,'.site-title')).startsWith(prefix)&&(await family(page,'#primary-menu a')).startsWith(prefix));
   for(const width of [320,390,980,1200,1201,1440]){
    await page.setViewportSize({width,height:1000});
    check(preset+' '+width+' responsive page fits',await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
   }
  }
  wp("set_theme_mod('htmxpress_font_body','serif');set_theme_mod('htmxpress_font_heading','');set_theme_mod('htmxpress_font_navigation','');");await page.reload();
  check('default heading follows body when not independently set',(await family(page,'.entry-title')).startsWith('Georgia'));
  // Real child stylesheet and its editor counterpart, scoped to this test URL only.
  fs.mkdirSync(child);fs.writeFileSync(path.join(child,'style.css'),'/*\nTheme Name: Typography acceptance fixture\nTemplate: htmxpress\nVersion: 9.7.4\n*/\n:root{--htmxpress-font-body:Georgia,serif;--htmxpress-font-heading:Arial,sans-serif;--htmxpress-font-navigation:Courier,monospace;}');
  fs.mkdirSync(path.dirname(mu),{recursive:true});
  fs.writeFileSync(mu,"<?php\nif(isset($_GET['htmxpress_typography_fixture']) && $_GET['htmxpress_typography_fixture']==='child'){add_filter('pre_option_stylesheet',function(){return 'htmxpress-typography-test';});add_filter('pre_option_template',function(){return 'htmxpress';});add_filter('pre_option_theme_mods_htmxpress-typography-test',function(){$mods=json_decode(base64_decode('"+encoded+"'),true)?:array();foreach(array('body','heading','navigation') as $role){unset($mods['htmxpress_font_'.$role]);}if(isset($_GET['owner'])){$mods['htmxpress_font_body']='monospace';$mods['htmxpress_font_heading']='serif';$mods['htmxpress_font_navigation']='classic-sans';}return $mods;});}\n");
  await page.goto(base+'?htmxpress_typography_fixture=child');
  check('child stylesheet has independent version',(await page.locator('#htmxpress-child-style-css').getAttribute('href')).includes('9.7.4'));
  check('child sets body heading and navigation defaults',(await family(page,'body')).startsWith('Georgia')&&(await family(page,'.site-title')).startsWith('Arial')&&(await family(page,'#primary-menu a')).startsWith('Courier'));
  await page.goto(base+'?htmxpress_typography_fixture=child&owner=1');
  check('saved owner selections override child defaults',(await family(page,'body')).startsWith('ui-monospace')&&(await family(page,'.site-title')).startsWith('Georgia')&&(await family(page,'#primary-menu a')).startsWith('Arial'));
  wp("set_theme_mod('htmxpress_font_body','serif');set_theme_mod('htmxpress_font_heading','humanist-sans');set_theme_mod('htmxpress_font_navigation','classic-sans');");
  await page.goto(base);
  for(const mode of ['light','dark']){
   await page.getByLabel('Appearance',{exact:true}).selectOption(mode,{force:true});
   check(mode+' retains selected families',(await family(page,'body')).startsWith('Georgia')&&(await family(page,'.site-title')).startsWith('"Avenir Next"'));
   await page.setViewportSize({width:1440,height:1000});await page.screenshot({path:path.join(out,mode+'-desktop.png')});
   await page.setViewportSize({width:390,height:1000});await page.locator('.menu-toggle').click();await page.screenshot({path:path.join(out,mode+'-mobile-menu.png')});await page.locator('.menu-toggle').click();
  }
  await page.emulateMedia({media:'print'});check('print keeps selected families',(await family(page,'body')).startsWith('Georgia'));await page.emulateMedia({media:'screen'});
  // Browser-render the CSS actually returned by WP editor filters, not fabricated fonts.
  for(const editor of ['block','classic']){
   const raw=editor==='block'?wp("$s=apply_filters('block_editor_settings_all',array('styles'=>array()),null);echo wp_json_encode($s['styles']);"):wp("$s=apply_filters('tiny_mce_before_init',array());echo wp_json_encode($s['content_style']);");
   const css=editor==='block'?JSON.parse(raw).map(s=>s.css||'').join('\n'):JSON.parse(raw);
   const p=await ctx.newPage();await p.setContent('<style>'+css+'</style><p>Body text</p><h2>Heading text</h2><nav class="wp-block-navigation">Navigation text</nav><section style="font-family:Courier"><h3>Authored</h3></section>');
   check(editor+' emitted editor CSS renders all roles',(await family(p,'body')).startsWith('Georgia')&&(await family(p,'h2')).startsWith('"Avenir Next"')&&(await family(p,'nav')).startsWith('Arial'));
   check(editor+' keeps authored inherited heading fonts',(await family(p,'h3'))==='Courier');
   await p.screenshot({path:path.join(out,editor+'-editor-css-fixture.png')});await p.close();
   if(editor==='block'){
    const core=JSON.parse(wp("ob_start();wp_print_scripts(array('wp-block-editor'));echo wp_json_encode(ob_get_clean());"));
    const scoped=await ctx.newPage();await scoped.goto(base);
    await scoped.setContent(core+'<h2 id="outside">Admin chrome fixture</h2><div class="editor-styles-wrapper"><p>Body</p><h2>Heading</h2><nav class="wp-block-navigation">Menu</nav><section style="font-family:Courier"><h3>Authored</h3></section></div>');
    await scoped.waitForFunction(()=>window.wp&&wp.blockEditor&&typeof wp.blockEditor.transformStyles==='function');
    const transformed=await scoped.evaluate(css=>wp.blockEditor.transformStyles([{css}],'.editor-styles-wrapper').join('\n'),css);
    check('real WordPress style transformer accepts typography CSS',!!transformed);
    await scoped.addStyleTag({content:transformed});
    check('scoped block-editor content renders selected fonts',(await family(scoped,'.editor-styles-wrapper p')).startsWith('Georgia')&&(await family(scoped,'.editor-styles-wrapper h2')).startsWith('"Avenir Next"')&&(await family(scoped,'.editor-styles-wrapper nav')).startsWith('Arial'));
    check('scoped editor styles do not change admin chrome',!(await family(scoped,'#outside')).startsWith('"Avenir Next"'));
    check('scoped block editor preserves authored group fonts',(await family(scoped,'.editor-styles-wrapper h3'))==='Courier');
    await scoped.screenshot({path:path.join(out,'block-editor-transformed-fixture.png')});await scoped.close();
   }
  }
  check('no browser exceptions',errors.length===0,errors);check('no font downloads introduced',fontRequests.length===0,fontRequests);await ctx.close();
  const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:900}}),p=await nojs.newPage();await p.goto(base);
  check('owner fonts work without JavaScript',(await family(p,'body')).startsWith('Georgia')&&(await family(p,'.site-title')).startsWith('"Avenir Next"'));await nojs.close();
 }finally{
  await browser.close();if(fs.existsSync(mu))fs.unlinkSync(mu);if(fs.existsSync(child))fs.rmSync(child,{recursive:true});
  wp("$v=json_decode(base64_decode('"+encoded+"'),true);if(false===$v){remove_theme_mods();}else{update_option('theme_mods_'.get_option('stylesheet'),$v);}$c=json_decode(base64_decode('"+childEncoded+"'),true);if(false===$c){delete_option('theme_mods_htmxpress-typography-test');}else{update_option('theme_mods_htmxpress-typography-test',$c);}");
  check('parent settings restored exactly',wp('echo wp_json_encode(get_theme_mods());')===before);
  check('child fixture option restored exactly',wp("echo wp_json_encode(get_option('theme_mods_htmxpress-typography-test'));")===childBefore);
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({passed:results.filter(r=>r.passed).length,failed:results.filter(r=>!r.passed).length,results},null,2));
 }
 console.log('typography browser: '+results.length+' assertions passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
