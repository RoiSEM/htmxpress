# HTMXPress 0.1.1 — user-test checkpoint

## Scope

This checkpoint contains the approved refined primary menu, core numbered archive/search pagination, dependency-free native command-palette search with an icon-only trigger and shortcut tooltip, and the measured first-paint header-stability fix. Existing local Anime.js parent motion is retained. Light/dark mode is not included. WordPress.org submission and production deployment remain outside this handoff.

## Repository recovery

The working theme had lost `.git` and its historical developer suites before this checkpoint. A fresh clone of the existing private `RoiSEM/htmxpress` repository at `99effe8` was compared with the current theme. Git history and missing developer files were restored without replacing approved local runtime changes. A full pre-recovery copy is preserved at `~/Documents/HTMXPress/checkpoint-source-backup/`. Version 0.1.1 invalidates cached 0.1.0 parent assets. The exported ZIP contains only the explicit installable runtime/documentation file set, not developer tests, local configurations, credentials, or Git metadata.

## Verification executed

The candidate archive was extracted into a separate runtime at `~/.hermes/cache/scratch/htmxpress-checkpoint-runtime/wp-content/themes/htmxpress` and exercised at `http://127.0.0.1:8089` on PHP 8.1.13, with an isolated filesystem and request-scoped URL overrides. It uses the existing local WordPress database for read-only content tests; canonical WordPress URLs, menu assignments, logo selection, posts, and settings were not changed.

- Source structural/syntax suite: **45 passed** on PHP 8.1.13 and **45 passed** on PHP 8.2.0.
- WordPress integration: **15 passed**, including selected parent theme and versioned parent stylesheet. Repeated against the extracted archive on PHP 8.1.13.
- Motion WordPress integration: **12 passed** on the canonical local site.
- Production PHP WordPress Coding Standards: **0 errors, 0 warnings**, exit 0 after correcting label-array alignment whitespace.
- First-party JavaScript syntax checks and production PHP syntax checks: passed.
- Independent technical review: no security or functional blockers reported. Reviewer read the tracked patch and actual new `navigation.js` and `search.js` files. Version/documentation and header-whitespace-only checkpoint edits followed that review; production behavior remained unchanged. Static pattern scanning of first-party production PHP/JS found no credential literals, unsafe eval, or shell-injection patterns; this is not a comprehensive security audit.
- Extracted archive, real PHP-rendered site: **65/65 search browser assertions passed**.
- Extracted archive: **30/30 pagination browser assertions passed**.
- Extracted archive: **10/10 CLS/usability scenarios passed**. Three fresh desktop runs and the delayed-script desktop diagnostic recorded CLS 0; normal 320/390px mobile recorded 0. Artificially delayed mobile enhancement recorded about 0.05, under the test's 0.1 bound. Blocked-script cases test fallback usability rather than claim a CLS score. Browser-observed metrics are not Lighthouse scores.
- Extracted archive: **25 motion browser assertions passed**, including actual animation, reduced motion/print cleanup, missing-engine fallback, and no-JavaScript pagination. The recovered historical test expected the removed Older posts link on a dynamic homepage. It now targets core numbered pagination and accepts an explicit blog URL; it verifies actual navigation and current page 2. This closes the previously reported fixture/selector failure without changing production pagination.
- Exact archive integrity, required assets, metadata, safe paths, file set and byte equality: all **6 release checks passed**. `navigation.js` and `search.js` are now explicit required-asset assertions.

## Evidence and rerun

Full test outputs and raw measurements are in `~/Documents/HTMXPress/checkpoint-evidence/`. The ZIP and SHA-256 manifest are under `~/Documents/HTMXPress/test-builds/`. Local browser helpers use the installed Playwright and Chromium headless shell; they are developer tools, not runtime dependencies.

```sh
php tests/theme_test.php
python3 tests/release_check.py --zip /path/to/htmxpress-0.1.1-checkpoint.zip
wp --path=/path/to/test-wordpress eval-file tests/wp-integration.php
wp --path=/path/to/test-wordpress eval-file tests/motion-integration.php
# Browser tools require HTMXPRESS_PLAYWRIGHT and CHROME_PATH.
node tests/search-browser.cjs http://127.0.0.1:8089 /path/to/evidence/search
node tests/pagination-browser.cjs http://127.0.0.1:8089 /path/to/evidence/pagination
node tests/cls-browser.cjs http://127.0.0.1:8089/lorem-ipsum/ /path/to/evidence/cls
HTMXPRESS_BLOG_URL=http://127.0.0.1:8089/blog/ node tests/motion-browser.cjs http://127.0.0.1:8089 /path/to/evidence/motion
```

## Boundaries and remaining broader-release gates

This completes a local user-test checkpoint, not production certification. Real-phone, Safari/Firefox, screen-reader and RTL acceptance remain separate. No custom logo is currently configured, so the earlier PDF's logo-specific warning is not ruled out and needs retesting with that logo restored. The Lighthouse accessibility/SEO/server-delivery findings were not silently changed. Local noindex remains intact. No fresh Lighthouse score, exhaustive HTTP fixture suite, block-alignment fixture suite, or Theme Check run is claimed for this checkpoint. The historical content-specific HTTP fixtures are not present in this local database. Previous reports document earlier checkpoints; this report supersedes their missing-test-suite and motion-pagination-test status where noted above.

## Final installable artifact and local test copy

- ZIP: `htmxpress-0.1.1-checkpoint.zip`, 31 files under one `htmxpress/` directory.
- SHA-256: `bdc77f6e2b32c12e6a164a7edb7403df9f793c701d55be572499804603a53043`.
- All final extracted runtime bytes match the archive. Only README/readme text changed after the browser-tested extraction; the production PHP/CSS/JS bytes were identical.
- After testing, the MAMP site's theme symlink to the development checkout was replaced with a regular copy of that exact extracted artifact. This protects the repository from WordPress theme-upload replacement. The original link is preserved at `~/Documents/HTMXPress/checkpoint-evidence/original-test-theme-symlink`; the source checkout remains at `~/Projects/htmxpress` with Git history intact.
- WordPress read-back confirmed the active template is `htmxpress` and the installed version is `0.1.1`. No menu assignment, logo, posts, site URL, or user-facing WordPress settings were changed.

No database dumps, credentials, local WordPress configuration or test-site branding are included in the installable theme.
