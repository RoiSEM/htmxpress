/* Real WordPress size acceptance. DOM-only sample content, reversible settings. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {chromium}=require(process.env.HTMXPRESS_PLAYWRIGHT||'/Users/georgeandrews/.hermes/hermes-agent/node_modules/playwright');
const site=process.env.HTMXPRESS_WP_PATH||'/Users/georgeandrews/Projects/htmxpress-local';
const base=process.argv[2]||'http://localhost/htmxpress-local/';
const out=process.argv[3]||'/Users/georgeandrews/Documents/HTMXPress/font-sizes-evidence';
const wp=code=>execFileSync('/Applications/MAMP/bin/php/php8.2.0/bin/php',['/opt/homebrew/bin/wp','--path='+site,'eval',code],{encoding:'utf8'}).trim();
const results=[];function check(name,passed,detail){results.push({name,passed:!!passed,detail});assert.ok(passed,name+' '+JSON.stringify(detail));}
const size=(p,s)=>p.locator(s).first().evaluate(e=>getComputedStyle(e).fontSize);
const sample='<section id="size-sample" class="entry-content"><p id="size-body">Body text in a temporary content fixture.</p><h1 id="size-h1">Heading one with a longer example title</h1><h2 id="size-h2">Heading two</h2><h3 id="size-h3">Heading three</h3><h4 id="size-h4">Heading four</h4><h5 id="size-h5">Heading five</h5><h6 id="size-h6">Heading six</h6><h2 id="size-authored" style="font-size:27px">Authored heading</h2><div style="font-size:26px"><h3 id="size-inherited">Authored group heading</h3></div><h2 id="size-preset" class="has-large-font-size">Preset heading</h2></section>';
async function fixture(p){await p.locator('main').evaluate((e,html)=>{document.querySelector('#size-sample')?.remove();e.insertAdjacentHTML('beforeend',html);},sample);}
const chosen="set_theme_mod('htmxpress_font_size_body',20);foreach(array('h1'=>48,'h2'=>40,'h3'=>34,'h4'=>28,'h5'=>22,'h6'=>18) as $role=>$value){set_theme_mod('htmxpress_font_size_'.$role,$value);}";
const reset="foreach(array_keys(htmxpress_font_size_options()) as $role){remove_theme_mod('htmxpress_font_size_'.$role);}";
const child=path.join(site,'wp-content/themes/htmxpress-size-test'),mu=path.join(site,'wp-content/mu-plugins/htmxpress-size-test.php');
(async()=>{
 fs.mkdirSync(out,{recursive:true});assert.ok(!fs.existsSync(child)&&!fs.existsSync(mu),'fixture paths must be free');
 const before=wp('echo wp_json_encode(get_theme_mods());'),encoded=Buffer.from(before).toString('base64');
 const childBefore=wp("echo wp_json_encode(get_option('theme_mods_htmxpress-size-test'));"),childEncoded=Buffer.from(childBefore).toString('base64');
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Users/georgeandrews/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell'});
 try{
  wp(reset);
  const ctx=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'}),p=await ctx.newPage(),errors=[],fonts=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.resourceType()==='font')fonts.push(r.url());});
  await p.goto(base);await fixture(p);
  const baseline={};for(const role of ['body','h1','h2','h3','h4','h5','h6','authored','inherited','preset'])baseline[role]=await size(p,'#size-'+role);
  const ui={title:await size(p,'.site-title'),nav:await size(p,'#primary-menu a'),search:await size(p,'.search-toggle'),appearance:await size(p,'#htmxpress-appearance')};
  wp(chosen);await p.reload();await fixture(p);
  for(const [role,value] of Object.entries({body:20,h1:48,h2:40,h3:34,h4:28,h5:22,h6:18}))check(role+' owner size reaches actual content',await size(p,'#size-'+role)===value+'px');
  check('actual entry title uses its selected heading size',await size(p,'.entry-title')===await p.locator('.entry-title').first().evaluate(e=>getComputedStyle(document.documentElement).getPropertyValue('--htmxpress-font-size-'+e.tagName.toLowerCase()).trim().replace('rem','')*16+'px'));
  for(const name of ['authored','inherited','preset'])check(name+' content size remains authoritative',await size(p,'#size-'+name)===baseline[name]);
  check('branding and navigation sizes stay unchanged',await size(p,'.site-title')===ui.title&&await size(p,'#primary-menu a')===ui.nav);
  check('search and appearance control sizes stay unchanged',await size(p,'.search-toggle')===ui.search&&await size(p,'#htmxpress-appearance')===ui.appearance);
  for(const mode of ['light','dark']){
   await p.getByLabel('Appearance',{exact:true}).selectOption(mode,{force:true});
   check(mode+' preserves body and heading sizes',await size(p,'#size-body')==='20px'&&await size(p,'#size-h2')==='40px');
   for(const width of [320,390,768,980,1200,1201,1440]){await p.setViewportSize({width,height:1000});check(mode+' '+width+' has no overflow',await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));}
   await p.setViewportSize({width:1440,height:1000});await p.screenshot({path:path.join(out,mode+'-desktop.png')});
   await p.setViewportSize({width:390,height:1000});await p.locator('#size-sample').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(out,mode+'-mobile-content.png')});
  }
  await p.evaluate(()=>document.documentElement.style.fontSize='125%');
  check('relative units respect browser root text size',await size(p,'#size-body')==='25px'&&await size(p,'#size-h2')==='50px');
  await p.evaluate(()=>document.documentElement.style.fontSize='200%');
  check('enlarged text remains available without page overflow',await size(p,'#size-body')==='40px'&&await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
  await p.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
  await p.emulateMedia({media:'print'});check('print keeps selected sizes',await size(p,'#size-body')==='20px'&&await size(p,'#size-h2')==='40px');await p.emulateMedia({media:'screen'});
  wp("set_theme_mod('htmxpress_font_size_body',32);set_theme_mod('htmxpress_font_size_h1',96);");await p.reload();await fixture(p);
  for(const width of [320,390,1440]){await p.setViewportSize({width,height:1000});check('maximum sizes '+width+' wrap without overflow',await size(p,'#size-body')==='32px'&&await size(p,'#size-h1')==='96px'&&await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));}
  wp("set_theme_mod('htmxpress_font_size_body',999);set_theme_mod('htmxpress_font_size_h2','calc(999px)');");await p.reload();await fixture(p);
  check('invalid saved values fall back instead of injecting CSS',await size(p,'#size-body')===baseline.body&&await size(p,'#size-h2')===baseline.h2);
  wp(reset);await p.reload();await fixture(p);
  for(const role of ['body','h1','h2','h3','h4','h5','h6'])check(role+' reset restores inherited default',await size(p,'#size-'+role)===baseline[role]);
  fs.mkdirSync(child);fs.writeFileSync(path.join(child,'style.css'),'/*\nTheme Name: Size acceptance fixture\nTemplate: htmxpress\nVersion: 9.7.5\n*/\n:root{--htmxpress-font-size-body:1.125rem;--htmxpress-font-size-h2:2.25rem;}');
  fs.mkdirSync(path.dirname(mu),{recursive:true});fs.writeFileSync(mu,"<?php\nif(isset($_GET['htmxpress_size_fixture']) && $_GET['htmxpress_size_fixture']==='child'){add_filter('pre_option_stylesheet',function(){return 'htmxpress-size-test';});add_filter('pre_option_template',function(){return 'htmxpress';});add_filter('pre_option_theme_mods_htmxpress-size-test',function(){$mods=json_decode(base64_decode('"+encoded+"'),true)?:array();foreach(array_keys(htmxpress_font_size_options()) as $role){unset($mods['htmxpress_font_size_'.$role]);}if(isset($_GET['owner'])){$mods['htmxpress_font_size_body']=22;$mods['htmxpress_font_size_h2']=44;}return $mods;});}\n");
  await p.goto(base+'?htmxpress_size_fixture=child');await fixture(p);
  check('real child supplies size defaults',await size(p,'#size-body')==='18px'&&await size(p,'#size-h2')==='36px');
  await p.goto(base+'?htmxpress_size_fixture=child&owner=1');await fixture(p);
  check('saved owner sizes override child defaults',await size(p,'#size-body')==='22px'&&await size(p,'#size-h2')==='44px');
  await p.goto(base+'?htmxpress_size_fixture=child');await fixture(p);
  check('reset restores child size defaults',await size(p,'#size-body')==='18px'&&await size(p,'#size-h2')==='36px');
  wp(chosen);
  for(const editor of ['block','classic']){
   const raw=editor==='block'?wp("$s=apply_filters('block_editor_settings_all',array('styles'=>array()),null);echo wp_json_encode($s['styles']);"):wp("$s=apply_filters('tiny_mce_before_init',array());echo wp_json_encode($s['content_style']);");
   const css=editor==='block'?JSON.parse(raw).map(s=>s.css||'').join('\n'):JSON.parse(raw),ep=await ctx.newPage();
   await ep.setContent('<style>'+css+'</style>'+sample);
   for(const [role,value] of Object.entries({body:20,h1:48,h2:40,h3:34,h4:28,h5:22,h6:18}))check(editor+' editor '+role+' matches selected size',await size(ep,'#size-'+role)===value+'px');
   check(editor+' editor keeps authored size',await size(ep,'#size-authored')==='27px');await ep.screenshot({path:path.join(out,editor+'-editor-content-fixture.png')});await ep.close();
   if(editor==='block'){
    const core=JSON.parse(wp("ob_start();wp_print_scripts(array('wp-block-editor'));echo wp_json_encode(ob_get_clean());")),sp=await ctx.newPage();await sp.goto(base);
    await sp.setContent(core+'<h2 id="outside">Outside editor</h2><div class="editor-styles-wrapper">'+sample+'</div>');await sp.waitForFunction(()=>window.wp&&wp.blockEditor&&typeof wp.blockEditor.transformStyles==='function');
    const outer=await size(sp,'#outside'),transformed=await sp.evaluate(css=>wp.blockEditor.transformStyles([{css}],'.editor-styles-wrapper').join('\n'),css);await sp.addStyleTag({content:transformed});
    check('real core scoped editor transform applies body and H2 sizes',await size(sp,'#size-body')==='20px'&&await size(sp,'#size-h2')==='40px');
    check('editor sizes do not restyle admin chrome',await size(sp,'#outside')===outer);
    check('scoped editor keeps authored block sizes',await size(sp,'#size-authored')==='27px');await sp.close();
   }
  }
  check('no browser exceptions',errors.length===0,errors);check('size controls add no font downloads',fonts.length===0,fonts);await ctx.close();
  const nj=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:900}}),np=await nj.newPage();await np.goto(base);
  check('body and actual entry heading work without JavaScript',await size(np,'body')==='20px'&&await size(np,'.entry-title')==='48px');await nj.close();
 }finally{
  await browser.close();if(fs.existsSync(mu))fs.unlinkSync(mu);if(fs.existsSync(child))fs.rmSync(child,{recursive:true});
  wp("$v=json_decode(base64_decode('"+encoded+"'),true);if(false===$v){remove_theme_mods();}else{update_option('theme_mods_'.get_option('stylesheet'),$v);}$c=json_decode(base64_decode('"+childEncoded+"'),true);if(false===$c){delete_option('theme_mods_htmxpress-size-test');}else{update_option('theme_mods_htmxpress-size-test',$c);}");
  check('parent settings restored exactly',wp('echo wp_json_encode(get_theme_mods());')===before);check('child option restored exactly',wp("echo wp_json_encode(get_option('theme_mods_htmxpress-size-test'));")===childBefore);
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({passed:results.filter(r=>r.passed).length,failed:results.filter(r=>!r.passed).length,results},null,2));
 }
 console.log('font sizes browser: '+results.length+' assertions passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
