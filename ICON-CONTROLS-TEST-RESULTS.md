# Search / appearance icon controls — local checkpoint

Implemented adjacent 44px Search magnifier and Appearance controls. Appearance
uses local outline sun, moon, monitor SVGs and labelled Light/Dark/System buttons.
Choice persists, synchronizes tabs and respects owner switching/appearance settings.
Escape and selection restore focus; outside click and Tab departure dismiss.
No-JS or blocked appearance script leaves no dead visible appearance button.

Executed:
- New actual icon UI acceptance: 56 assertions passed, also against extracted ZIP.
- State/palette regression: 44 passed (hidden legacy select state adapter).
- Font-size regression: 70 passed (hidden legacy select adapter for palette changes).
- Responsive header: 107/107 passed.
- Search: 65/65 passed.
- Owner/Customizer integration: 35 passed.
- CSS contract: 4 passed; PHP syntax and git diff --check passed.
- Exact ZIP release checks: 6 passed; 35 installed files match extracted artifact.
- Actual desktop light/mobile dark open-panel screenshots visually inspected.

Evidence: /Users/georgeandrews/Documents/HTMXPress/appearance-icons-evidence
ZIP: /Users/georgeandrews/Documents/HTMXPress/htmxpress-icon-controls-checkpoint.zip
SHA-256: 55abd76f1c66773dcea07eb70795813f581741581f402e70c2254dd3a19bd2be
Backup: /Users/georgeandrews/Documents/HTMXPress/icons-before-installed
Local site: http://localhost/htmxpress-local/

Existing user-customized palette was preserved. Browser tests use isolated contexts;
DB-writing regression suites restore owner settings exactly. No publication or push.
Chromium tested; Safari/Firefox and exhaustive accessibility not claimed.
Independent code-logic review passed with no blockers; transcript confirms reads of
PHP, JavaScript, CSS and icon acceptance tests. The reviewer did not execute tests;
execution counts above are from the main assistant's actual runs. Outside click and
focus departure close without stealing focus; Escape and selection restore focus.
This is not a directory submission checkpoint.
