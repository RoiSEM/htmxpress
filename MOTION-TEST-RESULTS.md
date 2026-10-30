# HTMXPress parent-motion proof of concept — verification

## Scope and state

Anime.js 4.5.0 replaces the proposed GSAP dependency for the first parent-motion
milestone, preserving the WordPress.org release objective. The author explicitly
approved direct implementation in this session because the saved specialist
profile was unavailable. No second commercial edition was built.

This is an unreleased addition to the 0.1.0 baseline, not a complete visual
redesign, public submission, approved directory listing, or production guarantee.
The historical submission report in TEST-RESULTS.md is not certification of these
changes. No commit, push, production deployment, or submission was performed.

## Implemented

- Locally bundled, tree-shaken Anime.js `animate` and `stagger` browser core.
  Only the minified core and parent initializer load, as deferred footer scripts
  with an explicit WordPress dependency; no jQuery or CDN dependency.
- Visible branding/menu entrances, once-only below-fold entry-header and
  top-level content heading/image reveals, and hover/focus microinteractions.
- Primary content and LCP images are not hidden or held behind an animation.
  No scroll hijacking, perpetual loops, or CSS pre-hiding.
- Reduced-motion and print handling, including live preference changes;
  inline-style restoration on completion, focus, and lifecycle cleanup.
- Static fallback without JavaScript, the library, or IntersectionObserver.
- `htmxpress_motion_enabled` filter; registered script handles remain available
  to child themes without editing the parent. Additional modules remain deferred.
- Upstream MIT license, readable matching bundled source, attribution, pinned
  npm SHA-512 verification, and a developer-only reproducible build recipe.

## Executed checks

Environment: Georges-MacBook-Air.local; disposable local WordPress 7.1.4 at
http://127.0.0.1:8086/ (PHP 8.2.0) and :8087 (PHP 8.1.13). Canonical source:
`/Users/georgeandrews/Projects/htmxpress`. Chromium 156.0.8078.74.

- TDD: new WordPress motion tests first failed with nine missing-feature
  assertions. The browser test first failed because no core was loaded. Both
  subsequently passed against the implementation.
- PHP structural/syntax suite: 45 passed on each PHP baseline.
- Existing WordPress integration: 15 passed on each PHP baseline.
- New motion WordPress integration: 12 passed on each PHP baseline, covering
  registration, version, dependency, loading strategy, and disabled default motion.
- Anonymous HTTP fixtures: 62 passed on each PHP server; protected/private content,
  escaping, native routes, and developer-test boundaries remain covered.
- Production PHP WordPress coding standards: exit 0.
- Motion browser suite: 25 passed, including actual computed mid-animation
  movement, readable initial content, focus cancellation, live reduced motion,
  print, hover behavior, four viewport widths, missing-engine and missing-observer
  fallbacks, no-JavaScript pagination, and absence of browser exceptions.
- Existing browser regression: 24 route/viewport cases passed. Axe scans on five
  page types reported no violations in the selected WCAG A/AA rule set. Manual
  accessibility and broad browser/device testing remain separate.
- A 119-interval desktop animation/scroll frame sample had median 16.7 ms,
  p95 16.7 ms, and maximum 16.8 ms. This is one local observation, not an FPS
  guarantee for arbitrary content, plugins, devices, or production hosting.
- Rebuilding twice with esbuild 0.25.12 produced identical source/minified hashes.
  The npm archive was SHA-512-verified before extraction. Readable bundled source
  contains no local user-path build comments.
- Exact 29-file ZIP passed all six release/archive checks. Its extracted files
  were selected by the disposable site's theme symlink and actually exercised:
  15 existing and 12 motion WordPress assertions, 62 HTTP checks, 25 motion browser
  checks, and Theme Check. Extracted file bytes still matched the ZIP afterward;
  the canonical source symlink was restored and verified in a finally block.
- Packaged Theme Check exited 0: no required findings or warnings; seven
  recommendations and one informational item remain, matching the baseline
  optional-feature/metadata concerns. These do not establish directory approval.

## Same-page performance comparison

Lighthouse 13.6.0, logged out, same local homepage and fixture content, fresh
headless Chrome profiles with extensions disabled. Three mobile and three desktop
runs in each phase; values below are medians. The PHP development server does not
compress these assets. These are local lab results, not field measurements.

| Metric | Before | With parent motion |
| --- | ---: | ---: |
| Mobile performance | 100 | 100 |
| Mobile LCP | 900.514 ms | 900.437 ms |
| Desktop performance | 100 | 100 |
| Desktop LCP | 242.430 ms | 322.510 ms |
| Mobile/desktop TBT | 0 ms | 0 ms |
| Mobile/desktop CLS | 0 | 0 |
| Total homepage transfer | 53,707 bytes | 95,381 bytes |

Desktop median LCP increased by 80.08 ms, while mobile was essentially unchanged.
Do not call this zero cost: the measured homepage payload increased by 41,674
bytes. Investigation of Lighthouse's LCP breakdown identified the same unanimated
post paragraph as the LCP element before/after, rather than an entrance-gated
heading or image. That observation does not establish a precise causal attribution
for the desktop timing difference. Retest representative image-heavy pages and
production-like compression/hosting before making broader performance claims.

Loaded script file sizes: core 37,025 bytes; initializer 2,980 bytes. Python gzip
size estimates are 14,497 and 1,198 bytes respectively; these estimates are **not**
the observed transfer sizes on the uncompressed test server. Readable source and
vendor attribution ship in the ZIP but are not requested by the parent runtime.

## Evidence and limits

Raw logs, browser reports, repeated Lighthouse JSON, manifests, and exact-artifact
results are in `/Users/georgeandrews/.hermes/cache/scratch/htmxpress-motion/`.
Key files: `before/summary.json`, `after/summary.json`, `regressions.json`,
`motion-browser.json`, `routes/browser-qa.json`, `installed-checks.json`, and
`htmxpress-motion-poc.manifest.json`. Scratch evidence can be pruned; this report
preserves the findings in the developer checkout.

Proof-of-concept archive SHA-256:
`92db92f8861e496fcab484222e2f64e9b95093f087713cdea2bbd6c69716a553`.

Independent technical review read the supplied authored runtime/build/test diff
and reported no blocking security or logic findings. The observed desktop LCP
increase remains documented; generated upstream code was not independently
audited by that reviewer. Small subsequent test-only additions cover focus
cancellation, missing IntersectionObserver, and frame sampling, and were actually
executed separately. This review is not exhaustive certification. Full visual
art direction, real-phone smoothness, Safari/Firefox coverage, screen-reader
acceptance, a fresh minimum-WordPress runtime run, and representative production
content/hosting performance are not established by these checks. The existing
static screenshot depicts the unchanged presentation, not every transient
animation state. Fresh author/release approval remains required.
