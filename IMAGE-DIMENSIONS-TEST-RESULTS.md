# Hero placeholder dimensions — local checkpoint

User supplied Great-download.pdf: localhost homepage on 0.1.3, 99 Performance /
100 Accessibility / 100 Best Practices / 100 SEO. User report measured FCP1.5s,
LCP2.1s, TBT0ms, CLS0; that is user-supplied Lighthouse evidence, not an agent rerun.
The report flagged img pointing to assets/images/hero-placeholder.svg without explicit
width/height. The SVG itself already has intrinsic 800x720 dimensions.

Added a render_block_core/image filter in hero.php that fills width=800/height=720
only for the exact parent bundled placeholder URI when both attributes are absent.
No serialized pattern/block markup or saved page content was rewritten. This also fixes
already-inserted copies at render time. Unrelated images and authored dimensions remain
unchanged. Main observed real homepage HTML now contains width800/height720 on the img.

Executed:
- Hero browser test went red on the missing dimensions before implementation.
- Hero PHP integration: 21 passed, including exact URI scope/idempotence/authored guards.
- Hero/native-block browser: 67 passed, also against exact extracted artifact.
- Footer browser regression: 63 passed.
- Exact ZIP checks: 7 passed; 45 installed files match extracted package.
- Theme Check on exact installed artifact exits 0: no required/error/warning findings,
  same 6 recommendations +1info as previous footer checkpoint.
- PHP lint and git diff --check passed.

Known editor-library fixture has unauthenticated core REST401 startup rejection;
block validity succeeds, not a full authenticated editor walkthrough. No new Lighthouse
score, complete accessibility or real plugin-form interoperability is claimed.

ZIP: /Users/georgeandrews/Documents/HTMXPress/htmxpress-footer-image-checkpoint.zip
SHA-256: 35f2c4590eb76670926c25ebb58f4d5eb0aca4aeaeb28fb70c7cc63578a6c65c
Manifest: /Users/georgeandrews/Documents/HTMXPress/htmxpress-footer-image-checkpoint.manifest.json
Extracted: /Users/georgeandrews/Documents/HTMXPress/footer-image-extracted/htmxpress
Source remains uncommitted/unpushed on top of 0.1.3; no directory submission.
SEO-fallback directory-policy question and exact author submission approval remain open.
Independent read-only code review passed with no reported blockers. Transcript confirms
reads of hero.php and both scoped hero acceptance tests; no design review or fresh
Lighthouse run was performed by the reviewer.
