# Archive pagination — test results

Date: 2026-10-30. Nothing was committed, pushed or deployed. The version stays at 0.1.0.

## Important: state of the repository

At 22:05, before this task started, `~/Projects/htmxpress` had been replaced by what looks like an extracted release package. It no longer had:

- `.git`
- `tests/` (`theme_test.php`, `release_check.py`, the integration suites, `navigation-browser.cjs`)
- `NAVIGATION-TEST-RESULTS.md`
- `MOTION-TEST-RESULTS.md`

The navigation runtime (header markup, `assets/js/navigation.js`, the nav CSS) was still there. This task didn't cause the change.

Before editing, I took a full snapshot: `~/Documents/HTMXPress/pagination-integration/pre-pagination-snapshot/`. All of my changes are in `pagination.patch` in the same folder, made with `diff -ru` against that snapshot.

Because the old suites are gone, **no structural PHP, release, or WordPress integration suite was run**. Only PHP lint and the new browser test were run.

## Change

- **`functions.php`:** a new pluggable function, `htmxpress_the_posts_pagination()`. It wraps core `the_posts_pagination()` with these settings:
  - `mid_size` 1 and `end_size` 1
  - `class` set to `pagination`
  - a translated accessible label: "Posts pagination"
  - "Previous page" / "Next page" text, with arrows that swap direction for RTL; the word "page" is screen-reader-only
  - a screen-reader-only "Page" before each number

  Core still handles the rest: routes and query strings, `aria-current="page"`, ellipses, leaving out Previous on the first page and Next on the last, and printing nothing when there is only one page.
- **`index.php`, `archive.php`, `search.php`:** each `the_posts_navigation()` call is replaced with the new function.
- **`style.css`:** new styles scoped to `.pagination`:
  - a hairline rule above, the same font as the navigation, and tabular figures
  - targets at least 44×44px
  - the current page marked by weight plus a teal 1.5px underline (the same signal as the current menu item)
  - navy arrows that nudge 3px on hover, only when reduced motion is off
  - a navy 2px focus outline
  - on desktop, the number group stays centred even on the first and last pages (uses `:has()`; browsers without it just show the numbers off-centre)
  - at 36rem and below, Previous/Next share the first row and the numbers wrap onto the row below
- **`languages/htmxpress.pot`:** adds 5 strings: "Posts pagination", "Previous", "Next", "Page", "page".
- **`README.md`, `CHANGELOG.md`:** updated.
- **New, developer only:** `tests/pagination-browser.cjs`. It only reads from the site; it never changes posts, menus or settings.

## Executed

The site was the live MAMP WordPress at http://localhost/htmxpress-local, PHP-rendered from the symlinked canonical theme. It uses existing fixtures: 57 posts, 3 per page, blog index at `/blog/`, front page is a static page. No data or settings were changed.

- **RED:** the new test timed out waiting for `nav.pagination` with a current page on `/blog/` (`red.log`).
- **First GREEN run:** two mobile "tap Next" checks failed. The cause was test timing: the tap's page load wasn't awaited. I fixed the test to wait for the URL, without loosening what it checks.
- **Final run: 30/30 passed** (`green/pagination-browser.json`, `green.log`). It covers:
  - `/blog/`, page 1: current page has `aria-current`, the nav has a label, there's no Previous, Next is present, page 19 is shown after an ellipsis, and the focus outline is solid and at least 2px. Clicking 2 goes to the real `/blog/page/2/`.
  - `/blog/page/10/`: Previous and Next are both present, pages 1 and 19 are shown with an ellipsis on each side, and Previous goes back one page.
  - `/blog/page/19/`: there's no Next, and 19 is the current page.
  - `/category/classic/`: Next stays on the category route (`/category/classic/page/2`).
  - `/?s=post`: every page link keeps `s=post`, and Next lands on `/page/2/?s=post`.
  - `/?s=Hello+world`: a single page of results, so no pagination is printed.
  - At 320, 390 and 1280 wide: nothing scrolls sideways, every target is at least 44×44, everything sits inside the viewport, and a tap on Next navigates (on the touch viewports).
  - With JavaScript turned off: Next works, and the current page is still marked.
  - No console errors on any page visited.
- **`php -l`** on every `*.php` and `template-parts/*.php` file: no errors.

## Screenshots reviewed

All are in `~/Documents/HTMXPress/pagination-integration/green/`, cropped to the pagination area.

- **`desktop-1280-blog-middle.png`:** reviewed before the final layout fix, and the review found the number group about 15px off-centre. I fixed the CSS and the run passed again. Other notes from that review were deliberate choices that match the approved navigation (Avenir, navy arrows, teal current-page line) or were already measured by the test (targets at least 44px). This exact file wasn't looked at again after the fix.
- **`desktop-1280-blog-first.png`:** reviewed after the fix. The numbers are centred (about 636px against a 640px column centre), Next is flush with the column's end edge, and the current page is clear. The outline on "2" comes from the test's own focus check.
- **`viewport-320-blog-middle.png`:** reviewed before the final desktop fix. Previous/Next sit on the first row and the numbers on the row below, with no clipping or overflow, and the current page is clear. The final fix also gives Previous/Next an equal-width `flex: 1 1 0` on small screens, which the browser check passed but I didn't look at again.
- Captured but not reviewed: `desktop-1280-blog-last.png`, `desktop-1280-search-page2.png`, `viewport-390-blog-middle.png`, `viewport-1280-blog-middle.png`.

## Remaining gates

- Restore or reconcile the canonical repository (`.git`, `tests/`, result docs), then run `theme_test.php`, `release_check.py`, the WordPress integration suites, and `navigation-browser.cjs`.
- Not tested: RTL in a browser, Safari/Firefox, real screen readers, and a release ZIP.
- No full regression and no accessibility conformance is claimed.

## Rerun

```sh
~/Documents/HTMXPress/pagination-integration/run-pagination-browser.sh ~/Documents/HTMXPress/pagination-integration/green
cd ~/Projects/htmxpress && for f in *.php template-parts/*.php; do php -l "$f"; done
diff -ru ~/Documents/HTMXPress/pagination-integration/pre-pagination-snapshot ~/Projects/htmxpress -x tests
```
