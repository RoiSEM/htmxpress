# HTMXPress 0.1.2 — release verification

User-authorized private GitHub push and installable ZIP checkpoint. Not WordPress.org
submission or production certification. Prior 0.1.1 reports remain historical evidence.

## Included
- Light/Dark/System palettes, optional visitor switching and Search/Appearance icons.
- Separate body/heading/navigation family controls and body/H1–H6 size controls.
- Shared semantic CSS tokens and BEM custom component conventions with child examples.
- Responsive header, Gutenberg content Navigation/Query Loop defaults and native forms.
- Excerpt-first automatic descriptions for eligible public singular content, with suite guards.

## Fresh verification against exact extracted and installed 0.1.2 ZIP

| Check | Passed |
| --- | --- |
| Release/archive checks | 6 |
| PHP structure/syntax | 48 |
| Public CSS contract | 4 |
| Appearance state/palette browser (legacy state adapter) | 44 |
| Actual icon UI browser | 56 |
| Typography browser/editor-content fixtures | 65 |
| Font-size browser/editor-content fixtures | 70 |
| Responsive header | 107 |
| Gutenberg Navigation/Query Loop | 65 |
| Comment form (no submission) | 60 |
| Search (simulated states labelled) | 65 |
| CLS/usability scenarios | 10 |
| Appearance PHP integration | 35 |
| Typography PHP integration | 27 |
| Size PHP integration | 151 |
| Description PHP integration | 19 |
| Description HTTP | 18 |
| Parent WordPress integration | 15 |

Scored CLS scenarios measured 0; blocked-script and menu scenarios test usability only.
A fresh Lighthouse/SEO score was not run. No custom logo currently exists; logo layout
is not certified. Chromium only; Safari/Firefox, full accessibility and authenticated
Customizer/editor UI walkthrough remain outside these checks. Editor-content tests use
actual WordPress filter output and core transformStyles, not full admin UI automation.
SEO suite checks simulate presence constants, not actual plugin installs.
Optional WordPress.org Theme Check was unavailable in earlier checks and is not claimed.

All DB-writing fixtures restore original owner/child settings; request fixtures clean up.
No content, logo, menus, site URLs or noindex settings were intentionally changed.
Secret-pattern scan of added/untracked text found no private keys, GitHub tokens or
provider-key patterns; this limited scan is not a comprehensive security guarantee.

## Artifact
- ZIP: /Users/georgeandrews/Documents/HTMXPress/htmxpress-0.1.2.zip
- Manifest: /Users/georgeandrews/Documents/HTMXPress/htmxpress-0.1.2.manifest.json
- SHA-256: 310256a80dc52c0dfb535c470d0f431d594dd34ee24bc2348d0cb03a52d05932
- 36 release files; tests/reports/Git metadata excluded.
- Extracted: /Users/georgeandrews/Documents/HTMXPress/release-0.1.2-extracted/htmxpress
- Actual local installed copy: /Users/georgeandrews/Projects/htmxpress-local/wp-content/themes/htmxpress
- Evidence: /Users/georgeandrews/Documents/HTMXPress/release-0.1.2-evidence
- Description HTTP evidence: /Users/georgeandrews/Documents/HTMXPress/meta-description-evidence
- Icon UI evidence: /Users/georgeandrews/Documents/HTMXPress/appearance-icons-evidence

Cumulative release code review passed with no reported blockers. Transcript confirms
reads of new runtime modules/appearance JavaScript, existing-runtime diffs and release
file-set checks. Earlier scoped reviews cover feature-specific behavior. One reviewer
summary called the hidden appearance select a no-JS fallback; it is actually a hidden
legacy state adapter, with no visible appearance switching when JavaScript is absent.
Owner/default CSS appearance still works. Optional multilingual RTL acceptance and
broader existing-child-theme checks remain outside the tested scope.

Remote SHA and ZIP-to-commit equality are verified after publication before claiming
push success; this report records pre-push release verification, not remote state.
