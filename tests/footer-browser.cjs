/* Live WordPress footer fixtures: no saved site/menu/content changes. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const {chromium}=require('/Users/georgeandrews/.hermes/hermes-agent/node_modules/playwright');
const site='/Users/georgeandrews/Projects/htmxpress-local',base='http://localhost/htmxpress-local/',out='/Users/georgeandrews/Documents/HTMXPress/footer-evidence';
const wp=code=>execFileSync('/Applications/MAMP/bin/php/php8.2.0/bin/php',['/opt/homebrew/bin/wp','--path='+site,'eval',code],{encoding:'utf8'}).trim();
const mu=path.join(site,'wp-content/mu-plugins/htmxpress-footer-test.php'),results=[];
function check(name,ok,detail){results.push({name,passed:!!ok,detail});assert.ok(ok,name+' '+JSON.stringify(detail));}
(async()=>{assert.ok(!fs.existsSync(mu));fs.mkdirSync(out,{recursive:true});const before=wp('echo wp_json_encode(array(get_theme_mods(),get_option("wp_page_for_privacy_policy"),get_option("blogname"),get_option("blogdescription")));');
const logo=JSON.parse(wp('$ids=get_posts(array("post_type"=>"attachment","post_mime_type"=>"image","posts_per_page"=>1,"fields"=>"ids"));echo wp_json_encode($ids);'))[0];
fs.writeFileSync(mu,`<?php
if(isset($_GET['htmxpress_footer_test'])){
 $kind=$_GET['htmxpress_footer_test'];
 add_filter('theme_mod_nav_menu_locations',function($locations)use($kind){if($kind==='full'){$locations['footer']=$locations['primary']??0;}else{unset($locations['footer']);}return $locations;});
 add_filter('pre_option_wp_page_for_privacy_policy',function()use($kind){return $kind==='full'?(int)get_option('page_on_front'):0;});
 add_filter('theme_mod_htmxpress_footer_description_visible',function()use($kind){return $kind!=='minimal';});
 add_filter('theme_mod_htmxpress_footer_description',function()use($kind){return $kind==='escape'?'<script>alert(1)</script><b>Safe description</b>':'A clear place to find the next step.';});
 add_filter('theme_mod_htmxpress_footer_copyright',function()use($kind){return $kind==='escape'?'Copyright "test" <script>alert(2)</script> <b>Owner</b>':'';});
 add_filter('theme_mod_htmxpress_footer_logo',function()use($kind){return $kind==='logo';});
 if($kind==='logo'){add_filter('theme_mod_custom_logo',function(){return ${Number(logo)||0};});}
}
`);
const b=await chromium.launch({executablePath:'/Users/georgeandrews/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell'});
try{const c=await b.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto(base);check('copyright appears on actual footer',await p.locator('.site-footer__copyright').count()===1);
for(const mode of ['light','dark']){
 await p.getByRole('button',{name:'Change appearance',exact:true}).click();await p.locator('.appearance-switcher__panel').getByRole('button',{name:mode==='light'?'Light':'Dark',exact:true}).click();
 for(const kind of ['minimal','full','logo']){
  await p.goto(base+'?htmxpress_footer_test='+kind);
  if(kind==='minimal'){check(mode+' no empty nav/privacy/description',await p.locator('.site-footer nav,.site-footer__privacy,.site-footer__description').count()===0);}
  if(kind==='full'){check(mode+' real core menu assigned request only',await p.locator('.site-footer__menu a').count()>0);check(mode+' published privacy page link appears',await p.locator('.site-footer__privacy').getAttribute('href')===base);}
  if(kind==='logo')check(mode+' actual WP logo image loads',await p.locator('.site-footer__logo img').evaluate(e=>e.complete&&e.naturalWidth>0));
  for(const width of [320,390,768,1440]){
   await p.setViewportSize({width,height:1000});await p.locator('.site-footer').scrollIntoViewIfNeeded();
   check(mode+' '+kind+' '+width+' no overflow',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   check(mode+' '+kind+' '+width+' links have 44px height',await p.locator('.site-footer a').evaluateAll(es=>es.every(e=>e.getBoundingClientRect().height>=44)));
   if(kind==='full'&&[390,1440].includes(width))await p.locator('.site-footer').screenshot({path:path.join(out,mode+'-'+width+'.png')});
  }
 }
}
await p.goto(base+'?htmxpress_footer_test=escape');check('owner text cannot execute scripts',!errors.length&&!(await p.locator('.site-footer').innerHTML()).includes('<script>'));
check('owner description clean plain text',(await p.locator('.site-footer__description').textContent())==='Safe description');
await p.locator('.site-footer__name').focus();check('keyboard focus visible',await p.locator('.site-footer__name').evaluate(e=>getComputedStyle(e).outlineStyle!=='none'));
await p.emulateMedia({media:'print'});check('footer remains readable in print',await p.locator('.site-footer__copyright').isVisible());
await c.close();const n=await b.newContext({javaScriptEnabled:false,viewport:{width:390,height:1000}}),q=await n.newPage();await q.goto(base+'?htmxpress_footer_test=full');check('footer navigation usable without JS',await q.locator('.site-footer__menu a').count()>0&&await q.locator('.site-footer__privacy').isVisible());await n.close();
}finally{await b.close();if(fs.existsSync(mu))fs.unlinkSync(mu);check('original owner/privacy/site settings unchanged',before===wp('echo wp_json_encode(array(get_theme_mods(),get_option("wp_page_for_privacy_policy"),get_option("blogname"),get_option("blogdescription")));'));fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({passed:results.filter(r=>r.passed).length,failed:results.filter(r=>!r.passed).length,results},null,2));}
console.log('footer browser: '+results.length+' assertions passed');})().catch(e=>{console.error(e);process.exitCode=1;});
