/* Developer-only. Uses real anonymous WordPress comment_form() output and the
 * candidate source CSS via request interception. Never submits a comment or
 * changes WordPress settings. Set HTMXPRESS_USE_INSTALLED_CSS=1 for installed QA.
 */
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.HTMXPRESS_PLAYWRIGHT || '/Users/georgeandrews/.hermes/hermes-agent/node_modules/playwright');
const base = (process.argv[2] || 'http://localhost/htmxpress-local').replace(/\/$/, '');
const out = process.argv[3];
const results = [];
const check = (group, name, passed, detail) => results.push({group, name, passed: !!passed, detail: detail === undefined ? null : detail});
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Users/georgeandrews/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell' });
  if (out) fs.mkdirSync(out, {recursive: true});
  try {
    for (const width of [320, 390, 768, 1280]) {
      const group = 'viewport-' + width;
      const context = await browser.newContext({viewport: {width, height: 1000}, hasTouch: width < 600});
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      if (!process.env.HTMXPRESS_USE_INSTALLED_CSS) {
        await page.route('**/wp-content/themes/htmxpress/style.css*', route => route.fulfill({contentType: 'text/css', body: fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8')}));
      }
      await page.goto(base + '/?p=1', {waitUntil: 'load'});
      await page.locator('#commentform').waitFor();
      check(group, 'comment-form heading is H2', await page.locator('#reply-title').evaluate(e => e.tagName === 'H2'));
      const layout = await page.evaluate(() => {
        const r = s => {const e = document.querySelector(s); const b = e.getBoundingClientRect(); return {x:b.x, y:b.y, right:b.right, bottom:b.bottom, width:b.width, height:b.height};};
        const fields = ['#comment', '#author', '#email', '#url'];
        return {
          author:r('#author'), email:r('#email'), website:r('#url'), comment:r('#comment'), form:r('#commentform'), submit:r('#submit'),
          consent:r('.comment-form-cookies-consent label'),
          labelsAbove: fields.every(sel => { const e=document.querySelector(sel);const label=document.querySelector('label[for="'+e.id+'"]');return label && getComputedStyle(label).display==='block' && label.getBoundingClientRect().bottom<=e.getBoundingClientRect().top; }),
          targets: fields.map(r), scrollWidth:document.documentElement.scrollWidth, viewport:document.documentElement.clientWidth,
          textareaResize:getComputedStyle(document.querySelector('#comment')).resize
        };
      });
      check(group, 'all field labels sit above inputs', layout.labelsAbove);
      check(group, width >= 640 ? 'Name and Email share an aligned row' : 'Name and Email stack on mobile', width >= 640 ? Math.abs(layout.author.y-layout.email.y)<1 && layout.email.x>layout.author.x : layout.email.y>layout.author.bottom && Math.abs(layout.email.x-layout.author.x)<1, layout);
      check(group, 'Website fills the form width', Math.abs(layout.website.width-layout.form.width)<1);
      check(group, 'text inputs and submit are at least 44px tall', [...layout.targets, layout.submit].every(r=>r.height>=44));
      check(group, 'consent label has a 44px clickable height', layout.consent.height>=44, layout.consent);
      check(group, 'no horizontal overflow or clipped fields', layout.scrollWidth<=layout.viewport && layout.targets.every(r=>r.x>=0 && r.right<=width));
      check(group, 'comment box is compact and vertically resizable', layout.comment.height>=144 && layout.comment.height<=224 && layout.textareaResize==='vertical', layout.comment.height);
      check(group, 'native required fields and email/url types retained', await page.evaluate(()=>document.querySelector('#comment').required && document.querySelector('#author').required && document.querySelector('#email').required && document.querySelector('#email').type==='email' && document.querySelector('#url').type==='url'));
      await page.locator('#author').focus();
      const focus = await page.locator('#author').evaluate(e=>({style:getComputedStyle(e).outlineStyle,width:parseFloat(getComputedStyle(e).outlineWidth)}));
      check(group, 'keyboard focus outline is visible', focus.style==='solid' && focus.width>=2, focus);
      await page.locator('#comment').fill('Local form validation check — not submitted.');
      await page.locator('#author').fill('Example visitor');
      await page.locator('#email').fill('invalid-email');
      check(group, 'native validation rejects malformed email', !(await page.locator('#commentform').evaluate(f=>f.checkValidity())));
      await page.locator('#email').fill('visitor@example.com');
      await page.locator('#url').fill('https://example.com');
      check(group, 'valid native form remains submittable (not posted)', await page.locator('#commentform').evaluate(f=>f.checkValidity() && f.method.toLowerCase()==='post' && new URL(f.action).pathname.endsWith('/wp-comments-post.php')));
      const consent = page.locator('#wp-comment-cookies-consent');
      const before = await consent.isChecked();
      await page.locator('label[for="wp-comment-cookies-consent"]').click();
      check(group, 'clicking consent label toggles native checkbox', (await consent.isChecked())!==before);
      await consent.setChecked(before);
      await page.locator('#comment').fill('');await page.locator('#author').fill('');await page.locator('#email').fill('');await page.locator('#url').fill('');
      await page.evaluate(()=>document.activeElement && document.activeElement.blur());
      if(out && [390,1280].includes(width)) await page.locator('#respond').screenshot({path:path.join(out,'comment-form-'+width+'.png')});
      if(width===1280){
        const reply = page.locator('.comment-reply-link').first();
        if(await reply.count()){
          await reply.click();
          check(group, 'native threaded reply selects a parent comment', Number(await page.locator('#comment_parent').inputValue())>0);
          await page.locator('#cancel-comment-reply-link').click();
          check(group, 'cancel reply restores the normal form', (await page.locator('#comment_parent').inputValue())==='0');
        }
      }
      await page.evaluate(()=>{document.documentElement.dir='rtl';});
      check(group, 'RTL layout stays within the viewport', await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
      check(group, 'no browser exceptions', errors.length===0, errors);
      await context.close();
    }
    const context = await browser.newContext({viewport:{width:390,height:844},javaScriptEnabled:false});
    const page = await context.newPage();
    if(!process.env.HTMXPRESS_USE_INSTALLED_CSS) await page.route('**/wp-content/themes/htmxpress/style.css*',route=>route.fulfill({contentType:'text/css',body:fs.readFileSync(path.join(__dirname,'..','style.css'),'utf8')}));
    await page.goto(base+'/?p=1',{waitUntil:'load'});
    check('no-js', 'native fields and submit visible without JavaScript', await page.locator('#comment').isVisible() && await page.locator('#author').isVisible() && await page.locator('#submit').isVisible());
    check('no-js', 'comment form still posts to WordPress', await page.locator('#commentform').evaluate(f=>f.method.toLowerCase()==='post' && new URL(f.action).pathname.endsWith('/wp-comments-post.php')));
    await context.close();
  } finally {await browser.close();}
  const failed = results.filter(r=>!r.passed);
  const report = {passed:results.length-failed.length,failed:failed.length,mode:process.env.HTMXPRESS_USE_INSTALLED_CSS?'installed CSS':'source CSS interception',commentSubmission:'not attempted; native validity and action checked only',results};
  if(out)fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2));
  console.log('comment form: passed '+report.passed+'/'+results.length);
  failed.forEach(r=>console.error(JSON.stringify(r)));
  if(failed.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
