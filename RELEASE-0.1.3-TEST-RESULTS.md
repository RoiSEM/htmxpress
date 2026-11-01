# HTMXPress 0.1.3 — release verification

Approved private GitHub/source update and installable ZIP for local user testing.
Adds three native hero patterns and optional Hero page template, shared frontend/editor
hero styling, H1-size integration and H2 comment-form heading. Prior 0.1.2 features retained.

## Exact artifact
- ZIP: /Users/georgeandrews/Documents/HTMXPress/htmxpress-0.1.3.zip
- Manifest: /Users/georgeandrews/Documents/HTMXPress/htmxpress-0.1.3.manifest.json
- SHA-256: cb4c4e7d679ced3836512ff66f02a122e6a52507391bf93e52c98da856e019d4
- 44 release files; no developer tests/reports or Git metadata in ZIP.
- Extracted: /Users/georgeandrews/Documents/HTMXPress/release-0.1.3-extracted/htmxpress
- Regular installed copy: /Users/georgeandrews/Projects/htmxpress-local/wp-content/themes/htmxpress
- All 44 files matched extracted artifact and installed copy before browser acceptance.
- Installed theme version read back as 0.1.3 after WordPress theme-cache cleanup.

## Fresh executed verification
| Gate | Result |
| --- | --- |
| Exact ZIP release checks | 7 passed |
| Hero registration/template/H1 PHP integration | 17 passed |
| Hero frontend/core-block validation browser | 65 passed |
| Typography browser/editor-content fixtures | 65 passed |
| Font-size browser/editor-content fixtures | 70 passed |
| Meta-description HTTP | 18 passed |
| Parent WordPress integration | 15 passed |
| Comment-form/reply regression, H2 included | 64/64 passed |
| Gutenberg Navigation/Query Loop | 65/65 passed |
| Responsive header | 107/107 passed |
| Actual appearance icon UI | 56 passed |
| PHP structure/syntax | 51 passed |
| CSS token/BEM contract | 4 passed |
| git diff --check | Passed |

Hero tests validate three native patterns using the installed wp.blocks parser, public
frontend rendering, single main H1, page-title/custom-title behavior, responsive light/dark,
centered alignment, split stacking, authored fonts/colors, protected/no-H1 fallback and no-JS.
The isolated editor-library fixture reports a core rest_not_logged_in 401 startup rejection;
block serialization validation passes, but a full authenticated inserter/editor walkthrough
is not certified. Actual frontend exceptions were absent. No form plugin processing added.

Tests use request-scoped content fixtures or restore temporary owner settings exactly;
existing pages, homepage, menus and content were not intentionally edited. Targeted secret
pattern scan found no private keys/GitHub tokens/provider key patterns; not exhaustive.
No new Lighthouse score, WordPress.org Theme Check, full accessibility, broad child-theme,
Safari/Firefox or production-hosting certification is claimed.

Use: edit a page → select Hero page template → Patterns → HTMXPress Heroes → choose
Text-led, Split or Centered. Set CTA destinations or remove buttons. Replace Post Title
with native H1 Heading for custom copy. Split image is a local decorative placeholder:
replace with real image/alt text or an optional form-plugin block.

Independent release-code review passed with no reported blockers; transcript confirms
reads of new helpers/templates/patterns/styles/tests and integration diffs. Reviewer
ran release checks with the ZIP test skipped; the exact ZIP checks above were separately
executed by the main assistant. No comprehensive compliance/security guarantee is made.
Remote push and ZIP-to-commit equality are verified after publication before reporting
success; this report records local acceptance, not remote state.
