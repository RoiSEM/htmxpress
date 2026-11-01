# Optional mobile archive — local trial checkpoint

Implemented in `archive-layout.php`, `assets/css/mobile-archive.css`, `functions.php`
and the existing `template-parts/content.php`. The regular local installed theme's
four runtime files are byte-for-byte equal to source. No new JavaScript or library.

## Try / undo

- Real blog: http://localhost/htmxpress-local/blog/
- Featured-image example: http://localhost/htmxpress-local/blog/#post-51
- Mobile layout applies at widths up to 48rem. Desktop remains the original archive.
- Appearance → Customize → Archives → Use swipe-style post previews on mobile.
- Enabled on this local trial site. Off by default on a new install; uncheck to undo.
- Scroll the whole document or use Next post. Read article opens the normal post.
  Existing numbered pagination and sticky-post behavior are preserved.
- Uses existing published demo content, images, typography, and light/dark tokens.
- Long text grows; image-less posts remain valid previews. Reduced-motion disables
  snapping. Header/footer remain reachable native snap targets.

Only `htmxpress_mobile_archive=true` was added to local theme mods. Comparison with
`Documents/HTMXPress/mobile-archive-test/before-mobile-archive-20261101-083254.zip`
confirmed all previously saved owner settings are unchanged. Backup ZIP is rollback
material, not an installable theme release.

## Executed evidence

New feature assertions: **69 passed**:
- CLI integration: 25; registered/sanitized owner control, default off, eligible
  queries, exclusions, real next-post anchors and end-of-page handling.
- Actual WordPress browser acceptance: 39; 320/390/600/768px, above-breakpoint return,
  desktop geometry equal to the pre-install baseline, featured and image-less posts,
  un-clipped text, 44px targets, native touch/wheel/keyboard/document scroll, Next,
  real post navigation, page 2, category heading/listing, existing appearance control,
  reduced-motion, no-JS, search/static-home/singular exclusions and no page errors.
- Reversible HTTP opt-out/restoration: 5; disabling removes modifier/CSS/actions;
  restores all settings exactly and confirms trial remains enabled.

Regression assertions: **450 passed**:
- Appearance icons 56; search 65; comment forms 64; responsive header 107;
  native pagination 30; Gutenberg 65; footer 63.
- CSS conventions: 4 tests passed. PHP syntax on 3 changed/new PHP files and
  `git diff --check` passed.
- Initial legacy search/pagination runners needed their documented
  `HTMXPRESS_PLAYWRIGHT` and `CHROME_PATH` environment overrides; reruns passed.

Evidence directory: `/Users/georgeandrews/Documents/HTMXPress/mobile-archive-test/`.
Primary light text-only and dark featured-image screenshots visually inspected.
The real Hermes pane was opened to the blog, and clicking Next changed the exact URL
from `#post-51` to `#post-34` and displayed the next actual post.

No live iOS/Safari device, authenticated Customizer UI walkthrough, full accessibility
certification, release packaging, version bump, commit, push or public deployment is
claimed. No posts, menus, logo, site URLs or privacy settings were edited.
