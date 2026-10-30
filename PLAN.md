# HTMXPress implementation plan

## Product direction

HTMXPress is a complete, animation-led classic WordPress parent theme as well as
an extensible developer foundation. Motion is a default selling feature, not a
child-theme demo. Preserve native WordPress behavior and fast, readable content.

## Next milestone: default parent motion

- [x] Confirm animation belongs in the parent and is enabled out of the box.
- [x] Limit this milestone to default animation behavior; additional animation modules
  and the packaged child starter are deferred.
- [x] Resolve the distribution licensing gate: author selected MIT-licensed Anime.js
  for the default parent motion; preserve the WordPress.org release objective.
- [x] Capture equivalent-page mobile and desktop performance baselines.
- [x] Add regression tests before implementing motion and script registration.
- [x] Bundle a pinned, attributed animation engine locally; no visitor CDN request.
- [x] Register the engine separately from the parent motion initializer, with
  explicit dependency ordering and deferred loading.
- [x] Implement coordinated, restrained default heading/content entrances,
  below-fold reveals, and navigation/control microinteractions. Choose the final
  treatments after inspecting existing markup; no scroll hijacking or loading gate.
- [x] Keep primary content readable immediately. Do not hide the main content or
  LCP candidate awaiting JavaScript, and animate transforms rather than layout.
- [x] Honor reduced motion, including preference changes while the page is open.
  Preserve keyboard focus, no-JavaScript operation, and readable failure fallback.
- [x] Provide a documented parent-motion opt-out and a clear extension point for
  child scripts, without requiring edits to parent files.
- [x] Verify actual browser behavior, mobile layouts, keyboard use, reduced motion,
  missing-library fallback, and no-JavaScript operation.
- [x] Compare repeated same-page, same-condition performance measurements; report
  LCP, CLS, TBT, script transfer weight, and interaction/scroll behavior. Investigate
  regressions before accepting the milestone; do not promise a perfect score.
- [x] Update architecture, attribution, changelog, and verification documentation.
  Re-run applicable integration, HTTP, and release checks against changed runtime.
- [x] Complete independent technical code review of the authored runtime/build
  changes; no blocking security or logic findings reported. This is not a full
  upstream-vendor audit or independent visual-design acceptance.
- [ ] Obtain author approval of the first motion pass; iterate toward the final
  visual design separately rather than claiming this is a finished redesign.

Implementation/measurement evidence is recorded in `MOTION-TEST-RESULTS.md`.
The default bundle exposes only Anime.js `animate` and `stagger`, not every
module. All six local Lighthouse runs with motion scored 100, with TBT/CLS zero;
desktop median LCP was 80.08 ms higher and total transfer 41,674 bytes higher.
This is a tested proof of concept, not a promise of zero animation overhead.

## Distribution/licensing gate

Resolved by author direction: use Anime.js, not GSAP, for the current parent-theme
proof of concept. Preserve its MIT copyright/license notice and verify the actual
pinned package before bundling. A separate GSAP commercial offering remains only
a future possibility; no second edition or engine abstraction is committed here.
Anime.js selection does not itself establish WordPress.org acceptance.

The existing 0.1.0 baseline targets a GPL-compatible WordPress.org submission.
GSAP's current Standard No Charge license permits commercial use but restricts
certain competing visual-animation-builder uses. Free of charge is not the same
as GPL-compatible. WordPress.org's theme requirements require all bundled assets
and libraries to use GPL-compatible licensing.

Do not silently replace the project's release objective or claim a GSAP-bundled
artifact remains directory-submission-ready. Obtain author direction before
bundling: prioritize GSAP and pursue a separately reviewed distribution strategy,
or preserve the directory target and select a GPL-compatible motion engine with
approval. Do not substitute an engine without approval, relabel GSAP as GPL, or
assume CDN loading avoids the requirements.

Primary sources checked for this decision:
- Anime.js license: https://github.com/juliangarnier/anime/blob/master/LICENSE.md
- GSAP Standard License: https://gsap.com/community/standard-license/
- WordPress theme requirements: https://make.wordpress.org/themes/handbook/review/required/

## Later milestones (retained)

- Reusable native CSS system, cascade layers, variables, and layout API.
- Locally bundled, verified HTMX 2.x, beginning with progressive pagination and
  preserving focus, announcements, errors, history, and native fallback.
- Packaged developer child starter, documented animation customization, and
  additional animation modules registered separately and loaded only when used.
- Fresh release QA and explicit author approval before public publication or
  submission. No commit, push, or submission is authorized by this plan alone.
