# Typography — local acceptance

## Implemented scope

- Appearance → Customize → Typography: separate Body, Heading and Navigation/interface family selectors.
- Five system/local presets: System Sans, Humanist Sans, Classic Sans, Serif and Monospace. No font downloads or new runtime dependency.
- Shared `--htmxpress-font-body`, `--htmxpress-font-heading`, `--htmxpress-font-navigation` root tokens.
- Parent defaults → child defaults → explicitly selected owner families. Inherit/reset emits no overriding font declaration.
- Heading defaults follow body; authored Gutenberg/group families and font sizes remain authoritative. Code blocks remain monospace.
- Block-editor and TinyMCE content styles receive validated owner selections. Admin chrome is not restyled.
- CSS-CONVENTIONS.md and README document child defaults and editor-style registration for child fonts.
- No new font-size/weight/line-height controls, uploads, font service, font library, commit, push or production deployment.

## Executed acceptance

| Check | Observed result |
| --- | --- |
| Typography browser acceptance | 65 assertions passed, including exact extracted artifact |
| Typography WordPress integration | 27 passed |
| Appearance browser regression | 44 passed |
| Appearance WordPress integration | 35 passed |
| Responsive header | 107/107 passed |
| Gutenberg Navigation / Query Loop | 65/65 passed |
| Comment form | 60/60 passed; no comment submitted |
| Search | 65/65 passed; suite labels simulated network states |
| CLS / usability | 10/10 scenarios passed; scored scenarios measured CLS 0 |
| Public CSS contract | 4 tests passed |
| PHP structure/syntax | 47 passed |
| Parent WordPress integration | 15 passed |
| Exact release ZIP checks | 6 passed |
| git diff --check | Passed |

Typography acceptance exercises all five presets across mobile/header-boundary/desktop
widths, independent roles, inherited headings, real child CSS and saved owner overrides,
authored fonts, light/dark, print, no-JS behavior and no font requests. It renders CSS
returned by the actual WordPress editor filters in content fixtures and also loads the
installed WordPress `wp-block-editor` package to execute its real `transformStyles()`
for a scoped editor fixture. Both scoped and unscoped editor-content font rendering pass.
These fixtures do not establish a full authenticated Customizer/editor UI walkthrough.

Actual light/dark desktop and mobile-menu screenshots were visually inspected, along
with the real-core-transformed editor-content fixture. Browser automation used Chromium;
Safari/Firefox, custom-logo behavior and comprehensive accessibility are not certified.
No custom logo is currently set. WordPress.org Theme Check was unavailable in the
previous checkpoint; this task does not claim directory readiness or approval.
Independent read-only code-logic/security review passed with no reported blockers.
The review transcript confirms the PHP integration and acceptance-test reads plus
snapshot-diff inspection of the font-related CSS and documentation. This was not
an independent visual/design review.

## Artifact identity

- Source: /Users/georgeandrews/Projects/htmxpress
- Local site: http://localhost/htmxpress-local/
- ZIP: /Users/georgeandrews/Documents/HTMXPress/htmxpress-typography-checkpoint.zip
- Manifest: /Users/georgeandrews/Documents/HTMXPress/htmxpress-typography-checkpoint.manifest.json
- SHA-256: d5de4ca5aa907de59eab70d5ee3f7207bfbddae5925ec6804ac8d64470d1ab0c
- Extracted artifact: /Users/georgeandrews/Documents/HTMXPress/typography-extracted/htmxpress
- Installed regular copy: /Users/georgeandrews/Projects/htmxpress-local/wp-content/themes/htmxpress
- Verified all 35 release files match the exact archive, extracted artifact and installed copy.
- Pre-typography source snapshot: /Users/georgeandrews/Documents/HTMXPress/typography-before-source
- Screenshots/JSON: /Users/georgeandrews/Documents/HTMXPress/typography-evidence

Owner settings were restored exactly; fixture child directories/MU plugins were removed,
and the fixture theme-mod option is absent. The active theme remains htmxpress. No
content, site URLs or menu assignment was intentionally changed. Existing uncommitted
appearance/BEM/Gutenberg/header/comment work remains intact. Default family selections
were not forced on the owner; the local site keeps its inherited choices after testing.
