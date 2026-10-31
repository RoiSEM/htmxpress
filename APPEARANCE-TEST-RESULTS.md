# Appearance and CSS contract — local acceptance

## Implemented

- Header Light / Dark / System selector, remembered visitor preference and tab synchronization.
- Owner default appearance, optional visitor switching, separate Customizer light/dark colors.
- Shared root color and layout tokens; canonical BEM custom component selectors with legacy markup aliases.
- WordPress-generated classes and authored block colors preserved.
- Parent defaults < child defaults < explicitly saved owner colors.
- CSS-CONVENTIONS.md includes the child branding/component example and development contract.
- Fonts remain unchanged. Changes are uncommitted/unpublished additions beyond the historical 0.1.1 checkpoint.

## Executed checks

| Check | Observed result |
| --- | --- |
| Actual WordPress appearance browser suite | 44 assertions passed, including extracted artifact |
| Customizer / sanitization / owner behavior integration | 35 passed |
| Responsive header regression | 107/107 passed |
| Gutenberg Navigation / Query Loop regression | 65/65 passed |
| Native comment form regression | 60/60 passed; no comment submitted |
| Search regression | 65/65 passed; simulated API states remain labelled in that suite |
| CLS / usability regression | 10/10 scenarios passed; measured CLS 0 in scored scenarios |
| CSS conventions | 3 passed |
| PHP structure / syntax | 46 passed |
| Parent WordPress integration | 15 passed |
| Release/archive checks | 6 passed against exact ZIP |
| git diff --check | Passed |

Visually inspected actual light/dark desktop and mobile menu/search screenshots.
The test site has no custom logo, so these results do not establish custom-logo behavior.
Browser automation used Chromium; Safari/Firefox and full accessibility compliance are not certified.
Customizer controls were registered and exercised via actual WordPress APIs; authenticated manual
Customizer UI interaction remains a user-test step. The optional `wp theme-check` command was
not installed; this is a local feature checkpoint, not WordPress.org submission approval.
Independent read-only code-logic/security review passed for appearance.php,
assets/js/appearance.js, PHP integration and appearance acceptance tests. Its
transcript confirms reads of all scoped files; no blockers were reported.
This was not an independent visual/design review.

## Artifact and target

- Source: /Users/georgeandrews/Projects/htmxpress
- Local site: http://localhost/htmxpress-local/
- ZIP: /Users/georgeandrews/Documents/HTMXPress/htmxpress-appearance-checkpoint.zip
- Manifest: /Users/georgeandrews/Documents/HTMXPress/htmxpress-appearance-checkpoint.manifest.json
- SHA-256: a3a81fa82ae41d650aecb272675ad34090985d0e554fc3cf149c7442108ae0bf
- Extracted artifact: /Users/georgeandrews/Documents/HTMXPress/appearance-extracted/htmxpress
- Installed theme: /Users/georgeandrews/Projects/htmxpress-local/wp-content/themes/htmxpress
- Verified all 34 release files match the extracted artifact and installed regular copy.
- Original installed theme backup: /Users/georgeandrews/Documents/HTMXPress/appearance-before-installed
- Screenshots and browser JSON results: /Users/georgeandrews/Documents/HTMXPress/appearance-evidence

Test fixtures restored the original parent settings exactly and removed their child theme,
MU plugin and fixture option. The active theme remains htmxpress; menus, logo, content and
site URLs were not intentionally modified. No push, publication or production deployment occurred.
