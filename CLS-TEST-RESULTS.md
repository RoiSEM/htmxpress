# Desktop header CLS — test results

Date: 2026-10-30. Nothing was committed, pushed or deployed, and there was no version bump or ZIP. The repository has no `.git` and the historical suites are still missing; both were already gone before this work.

The snapshot taken before any edits is at `~/Documents/HTMXPress/cls-integration/pre-cls-snapshot/`. File hashes from before and after are in `pre-cls-hashes.txt` and `post-cls-hashes.txt`.

**Changed:** `functions.php` and `style.css`.
**Added:** `tests/cls-browser.cjs`.

## Cause (measured, not assumed)

The page tested was http://localhost/htmxpress-local/lorem-ipsum/ in a fresh, logged-out headless Chromium 156 context with a cold cache. Layout shifts were recorded with a `PerformanceObserver` that `addInitScript` registers before navigation, excluding shifts caused by recent input.

**Before the fix:** CLS was about 0.647 on all three 1350px desktop loads, from a single shift at roughly 340ms (`before/cls-raw.json`).

- The shift's sources were `nav#site-navigation.main-navigation.is-enhanced` (height 260px → 96px), `div.site-branding`, menu `li` items, `div.site-search`, and `main#primary` (y 394 → 177).
- In the first paint, the header was in its no-JS state: nested submenus fully expanded and the search form on its own row. Then the deferred `navigation.js` and `search.js` switched it to the compact enhanced layout.
- With those scripts delayed 1500ms (route interception, a diagnostic case), the same shift happened on desktop (0.643) and on mobile at 390px (0.637, caused by the search form collapsing).
- Normal mobile loads at 390/320 measured 0, and JS-off measured 0.

**Scope of the diagnosis:**
- **The custom logo remains unverified:** no custom logo is set on the site right now (it shows the text title "HTMx Press"). The unsized-logo warning in the PDF could not be reproduced in this configuration; this does not rule out an additional logo-related issue when that logo is restored.
- **motion.js was left unchanged:** the measured geometry change coincided with the header's fallback-to-enhanced transition. These measurements did not establish the animation engine as the cause.

## Fix

- **`functions.php`:** a pluggable `htmxpress_js_flag()` hooked to `wp_head` at priority 1. It prints a tiny inline script (through core's `wp_print_inline_script_tag`) that adds `html.htmxpress-js` before first paint.
  - **Failsafe:** at window `load`, if the nav or the search control still isn't enhanced (scripts blocked, failed, or native dialog unsupported), the script removes the class, so the full no-JS fallback returns.
- **`style.css`:**
  - The enhanced header rules now also apply under `.htmxpress-js`: `.main-navigation.is-enhanced` became `.main-navigation:is(.is-enhanced, .htmxpress-js *)`.
  - The no-JS-only rules now exclude it: `:not(.is-enhanced):not(.htmxpress-js *)`.
  - Until the scripts run, the exact space of the buttons they insert is reserved:
    - desktop: padding on parent links equal to the submenu toggle width
    - mobile: a 44px placeholder for the Menu button
    - search: a 44×44 placeholder; the form is hidden only while JavaScript is expected, and returns via the failsafe
  - Visuals, translated strings, link and toggle semantics, child-theme overrides, and the no-JS markup are all unchanged. Nothing hides `main`, and nothing holds back the LCP.

## Results: before and after, same script and conditions

Command: `run-cls-browser.sh <dir>`, 1350×940 desktop. CLS uses session windows (largest window; a gap over 1s or a window over 5s starts a new one). The raw sum is also recorded.

| Scenario | Before CLS | After CLS |
|---|---|---|
| desktop-1350 normal, run 1 | 0.6474 | 0 |
| desktop-1350 normal, run 2 | 0.6476 | 0 |
| desktop-1350 normal, run 3 | 0.6476 | 0 |
| desktop-1350, theme scripts delayed 1500ms (diagnostic) | 0.6430 | 0 |
| mobile-390 normal | 0 | 0 |
| mobile-320 normal | 0 | 0 |
| mobile-390, scripts delayed 1500ms (diagnostic) | 0.6367 | 0.0499 |
| desktop-1350, JavaScript off | 0 | 0 |

- **Before** the run was **3/8** (`before.log`); the test failed on the original source.
- **After**: **10/10** scenarios within CLS ≤ 0.1 and usable (`after.log`, `after/cls-summary.json`, `after/cls-raw.json`). The two added scenarios:
  - **Theme scripts blocked:** the class is removed and the full no-JS menu and search form are visible.
  - **Menu still works:** desktop dropdown click and Escape; mobile Menu tap with the panel visible and the button at least 44px tall.
- **Residual:** 0.0499 on mobile, only when the scripts are artificially delayed 1.5s. The 44px placeholder is narrower than the real "Menu" button, so `main` moves slightly. Normal loads are 0.

**Regressions:**
- search browser **65/65** (`search-regression.log`)
- pagination browser **30/30** (`pagination-regression.log`)
- `php -l functions.php` and `node --check tests/cls-browser.cjs` both pass

**Screenshots reviewed after the final change** (all in `after/`):
- **`desktop-1350-dropdown-open.png`:** one header row, chevrons in place, the dropdown flush on the header rule, the icon-only search button present.
- **`mobile-390-menu-open.png`:** the panel opens at full width with hairline rows. With the current long tagline, the search button wraps to its own row below. That's the existing wrapping behaviour, not caused by this fix. I tried a fix (letting the branding shrink), but it broke the menu-function check, so I reverted it.
- **`desktop-1350-scripts-blocked-fallback.png`:** the usable no-JS fallback: all links visible as lists and the search form visible.

## Limitations

- Lighthouse isn't installed locally, so there are no Lighthouse scores here; only browser-measured CLS. Please re-run Lighthouse desktop yourself to confirm.
- The custom-logo case couldn't be retested because no logo is currently set.
- Real devices, Safari and Firefox weren't tested.
- The separate Accessibility, SEO and TTFB items in your reports were deliberately left alone.

## Rerun

```sh
~/Documents/HTMXPress/cls-integration/run-cls-browser.sh ~/Documents/HTMXPress/cls-integration/after
~/Documents/HTMXPress/search-integration/run-search-browser.sh ~/Documents/HTMXPress/cls-integration/search-regression
~/Documents/HTMXPress/pagination-integration/run-pagination-browser.sh ~/Documents/HTMXPress/cls-integration/pagination-regression
cd ~/Projects/htmxpress && php -l functions.php && ~/.nvm/versions/node/v22.23.1/bin/node --check tests/cls-browser.cjs
```
