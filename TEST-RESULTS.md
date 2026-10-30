# HTMXPress — submission-candidate verification

## Scope

The current milestone is a minimal standalone WordPress.org submission candidate,
not a visual redesign. HTMX, a CSS framework, and a packaged child starter remain
future work. No public submission or directory approval is claimed.

The supplied Mac Mini theme archive matched the canonical source checkout
byte-for-byte. Current execution is on the MacBook Air, using a disposable local
WordPress installation; no live Mini runtime access is claimed.

## Executed release checks

- WordPress 7.1.4 with PHP 8.2.0: 15 WordPress integration assertions passed.
- Anonymous HTTP fixture checks: 62 passed, including private/password-protected
  content boundaries, native routes, escaped search, and the developer-test guard.
- PHP 8.1.13 and PHP 8.2.0 structural/syntax checks: 45 passed on each baseline.
- WordPress coding standards for production PHP: exit 0.
- Clean Chromium browser: 24 responsive route/viewport cases passed (360, 390,
  768, and 1200 pixels); no page JavaScript errors observed.
- Axe scans on five page types: no reported WCAG A/AA violations in the selected
  rule set. Incomplete/manual checks remain separate from automated results.
- Keyboard skip link moved focus to the main content target.
- Pagination was exercised with JavaScript disabled.
- An actual 1200 × 900 theme screenshot was captured with original demo text and
  without browser chrome or administrator overlays; original test-site branding
  was restored after capture.
- A POT translation template was generated from the theme strings.
- The exact 24-file ZIP was extracted and installed into the disposable site;
  installed file hashes matched the ZIP before and after testing.
- Packaged Theme Check exited 0 with no required findings or warnings. Seven
  recommendations and one informational item remain; they do not require adding
  optional widgets, block patterns, header backgrounds, or invented public URLs.
- All 39 recorded artifact-gate operations/assertions passed. This is a count of
  gate records, not 39 independent test cases; individual suite counts are listed
  separately and must not be added as if they measure unique coverage.
- The declared minimum WordPress 7.1 core was downloaded and checksum-verified.
  Its actual runtime with PHP 8.1.13 passed 15 integration and 62 HTTP checks.
- A disposable child with version 9.9.9 exercised root-template, template-part,
  stylesheet, and hook overrides. A simulated parent 0.1.1 update and reinstall of
  the 0.1.0 candidate preserved the child file hashes and independent style versions.
  The test clears theme metadata as WordPress's real updater does; direct file
  replacement without that invalidation initially exposed a test-harness cache issue.
- A generated French MO fixture loaded through WordPress and translated the skip
  link and menu label. This verifies the runtime loading path, not a full translation.
- Advertised wide/full block alignment initially failed four desktop cases. A
  targeted CSS fix passed all eight LTR/RTL and narrow/wide viewport cases, including
  the exact installed candidate, without horizontal overflow in those cases.
- Initial release gates correctly failed for the missing screenshot, screenshot
  attribution, and verification report before those artifacts were added.

## Performance and final review

The initial clean-browser Lighthouse 13.6.0 measurements had median performance
100 on mobile and desktop over three runs each, with median TBT and CLS zero.
One initial mobile run scored 84, illustrating host/run variability rather than a
guaranteed score. After the alignment fix, all three final mobile runs and all
three final desktop runs scored 100 performance. Final median LCP was 0.901 seconds
mobile and 0.243 seconds desktop; median TBT and CLS remained zero. The measured
homepage payload was 53,707 bytes. These are controlled local-page results, not a
guarantee for image-heavy content, plugins, or production hosting.

Independent final review read the full changed-code/tests/documentation artifact
and the complete runtime text extracted from the exact ZIP. A coverage check caught
that the first pass only listed ZIP paths; the bounded follow-up actually read all
18 runtime PHP/CSS/JSON files and returned concrete code observations with no
blocking findings. This is a code review, not exhaustive security certification.
The ZIP SHA-256 is `4961540f149c1f61b6034e65748c1726dd9024bb19722e75c20f941f283634bd`.
Final author approval of the working name, screenshot, rights/account obligations,
and exact candidate remains required. Nothing has been submitted publicly.
The author authorized a private GitHub update separately from submission;
WordPress.org submission is on hold pending additional updates and fresh approval.

Best Practices 96 reflects a missing `/favicon.ico` on the PHP development server;
SEO 90 reflects the absence of a meta description. These are retained honestly:
the theme does not bundle a forbidden favicon file or add SEO-plugin functionality
to inflate a score. These runs do not establish production hosting performance.

## Audit reconciliation

The independent baseline audit's claimed search-attribute escaping vulnerability
was a false positive: WordPress `get_search_query()` defaults to attribute escaping
and calls `esc_attr()`. Core source was inspected and malicious-query HTTP fixtures
passed. No redundant escaping change was made. The screenshot/documentation gaps
were resolved; the block-alignment gap was reproduced and fixed.

## Boundaries

A theme-directory name lookup is not reservation or legal/trademark clearance.
No directory theme matching `htmxpress` was returned by the official API during
this check; final naming approval remains with the author and WordPress reviewers.

Axe/Lighthouse do not replace manual accessibility testing. The theme does not
claim `accessibility-ready`. Full screen-reader testing, a broad Safari/Firefox
matrix, production hosting behavior, arbitrary plugins, and every child theme are
not established by the current checks. Current and declared-minimum executions use
WordPress 7.1.4 and a separately downloaded, verified WordPress 7.1 installation.

The single source of truth for raw execution evidence and the installable ZIP is
the separate release directory, not the theme runtime. Developer tools and reports
are excluded from the installable ZIP.
