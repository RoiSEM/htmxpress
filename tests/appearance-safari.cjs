/* Reproduce Safari's null relatedTarget on button activation without a site. */
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium} = require('/Users/georgeandrews/.hermes/hermes-agent/node_modules/playwright');

(async () => {
  const browser = await chromium.launch({executablePath: '/Users/georgeandrews/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell'});
  try {
    const page = await browser.newPage();
    await page.setContent(`<html data-htmxpress-appearance="system" data-htmxpress-switching="true"><body>
      <div class="appearance-switcher">
        <select id="htmxpress-appearance"><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select>
        <button class="appearance-switcher__toggle" hidden>Change appearance</button>
        <div class="appearance-switcher__panel" hidden>
          <button data-appearance-value="system">System</button><button data-appearance-value="light">Light</button><button data-appearance-value="dark">Dark</button>
        </div>
      </div><button id="outside">Outside</button></body></html>`);
    await page.addScriptTag({path: path.join(__dirname, '../assets/js/appearance.js')});
    await page.evaluate(() => document.dispatchEvent(new Event('DOMContentLoaded')));
    await page.locator('.appearance-switcher__toggle').click();
    await page.locator('.appearance-switcher__panel [data-appearance-value="system"]').focus();
    // Safari may not focus clicked buttons: focusout fires with no destination before click.
    await page.evaluate(() => document.querySelector('.appearance-switcher__panel [data-appearance-value="system"]').dispatchEvent(
      new FocusEvent('focusout', {bubbles: true, relatedTarget: null})
    ));
    assert.equal(await page.locator('.appearance-switcher__panel').isVisible(), true, 'null focus destination must leave the panel open for click');
    await page.locator('[data-appearance-value="dark"]').click();
    assert.equal(await page.locator('html').getAttribute('data-htmxpress-appearance'), 'dark');
    await page.locator('.appearance-switcher__toggle').click();
    await page.locator('#outside').focus();
    assert.equal(await page.locator('.appearance-switcher__panel').isVisible(), false, 'known focus departure still dismisses');
    console.log('Safari focus regression: 3 assertions passed');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
