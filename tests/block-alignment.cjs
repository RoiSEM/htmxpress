/* Optional developer browser regression. The theme itself needs no Node runtime.
 * HTMXPRESS_PLAYWRIGHT=/path/to/playwright CHROME_PATH=/path/to/chrome \
 *   node tests/block-alignment.cjs http://127.0.0.1:8086/?page_id=20
 */
const {chromium} = require(process.env.HTMXPRESS_PLAYWRIGHT || 'playwright');
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true});
  const results=[];
  try {
    const page=await browser.newPage();
    for (const direction of ['ltr','rtl']) {
      for (const width of [360,768,1200,1600]) {
        await page.setViewportSize({width,height:900});
        await page.goto(process.argv[2],{waitUntil:'networkidle'});
        await page.evaluate(dir=>{document.documentElement.dir=dir;},direction);
        const geometry=await page.evaluate(()=>{
          const rect=id=>{const r=document.getElementById(id).getBoundingClientRect();return {width:r.width,left:r.left,right:r.right};};
          return {normal:rect('normal-fixture'),wide:rect('wide-fixture'),full:rect('full-fixture'),scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth};
        });
        const desktop=width>=1200;
        const passed=geometry.scroll<=geometry.client+1 && geometry.wide.left>=-1 && geometry.full.left>=-1 && geometry.wide.right<=geometry.client+1 && geometry.full.right<=geometry.client+1 && (!desktop || (geometry.wide.width>geometry.normal.width+10 && geometry.full.width>=geometry.wide.width));
        results.push({direction,width,...geometry,passed});
      }
    }
    console.log(JSON.stringify({passed:results.every(r=>r.passed),results},null,2));
    if (results.some(r=>!r.passed)) process.exitCode=1;
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
