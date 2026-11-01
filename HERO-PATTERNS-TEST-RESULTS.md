# Native hero patterns — local checkpoint

## Implemented
- Native page patterns: Hero — Text-led, Hero — Split, Hero — Centered.
- Inserter category: HTMXPress Heroes. No custom block, hero JS or required plugin.
- Post Title block defaults to H1; replace with a native H1 Heading for custom copy.
- Optional Hero page template suppresses the automatic title when content contains
  a static H1 or explicit H1 Post Title block. No-H1/protected pages retain normal
  page rendering; regular page template is unchanged. Reusable/plugin-generated
  heading content is not resolved by the static check.
- Shared-token BEM hero stylesheet, matching editor stylesheet, child CSS after hero.
- Owner H1 size also controls hero headline size. Editable native buttons start with
  no destination: set real links or remove them. Split uses a bundled decorative
  placeholder; replace it with a real image/alt text or a form plugin's block.
- No form processing; no page/homepage/menu/content settings were changed.
- Existing local H2 comment-form fix is included in the tested artifact.

## Executed
- Hero PHP integration: 17 assertions passed.
- Actual WordPress frontend/native-block validation browser: 65 assertions passed,
  including exact extracted artifact. All three patterns contain valid core blocks
  according to the installed wp.blocks parser, one main H1 with default/custom titles,
  mobile/desktop light/dark fit, split stacking, centered alignment, authored styles,
  no-JS content and protected/no-H1 template fallback.
- Editor-library fixture is isolated from the frontend. It reports a core REST
  rest_not_logged_in 401 startup rejection because the fixture has no admin login.
  Block serialization validation succeeded; this is NOT a full authenticated
  editor/inserter interaction test. Frontend page exceptions: none.
- Comment form regression: 64/64 passed.
- Typography/browser/editor-style regression: 65 passed.
- PHP syntax: 24 runtime/pattern/template files passed.
- CSS contract: 4 passed; git diff --check passed.
- Exact archive: 7 tests passed; all 44 installed release files match extracted ZIP.
- Actual text-led/centered desktop and split/mobile-dark screenshots visually inspected.

## Artifacts and boundaries
ZIP: /Users/georgeandrews/Documents/HTMXPress/htmxpress-heroes-checkpoint.zip
SHA-256: 2953fa06cf7800c4379f756955533510b116f954c2f472ec07a54e97438bbb8b
Evidence: /Users/georgeandrews/Documents/HTMXPress/hero-patterns-evidence
Extracted: /Users/georgeandrews/Documents/HTMXPress/heroes-extracted/htmxpress
Installed: /Users/georgeandrews/Projects/htmxpress-local/wp-content/themes/htmxpress
Backup: /Users/georgeandrews/Documents/HTMXPress/heroes-before-installed

This is an uncommitted local checkpoint built on the existing 0.1.2 metadata;
it does not replace the previously pushed 0.1.2 release. No push or publication.
Browser fixtures are request-scoped and removed in finally; owner settings restore
exactly. Actual plugin form insertion/submission, full admin UI, Safari/Firefox,
exhaustive accessibility and broad child-theme compatibility are not certified.
Independent general-code review passed with no blockers; transcript confirms source,
pattern, template, style and test reads. No design-worker was launched.
