# Changelog

All notable changes to this project will be documented in this file.

## [0.1.6] — directory review revision

- Removed the automatic SEO meta-description module and its child filters; use a
  plugin for metadata. The theme no longer prints description tags.
- Removed the Theme URI to the private repository. Header Text visibility and
  saved color now affect the site title and tagline; hidden text retains an
  accessible home link. Fixed Safari appearance selection after null focusout.
- Updated directory documentation and dropped the unused early appearance file.

## [0.1.5] — footer and submission preparation

- Added intrinsic width/height for the bundled Split hero placeholder at block-render
  time, including previously inserted patterns, without rewriting saved page content
  or overriding authored image dimensions. Native block serialization stays unchanged.

- Finished the shared-token footer with optional native Footer Menu, site identity,
  editable short description/copyright, optional site logo and core privacy-policy link.
  Footer controls live in the Customizer; no menus or privacy pages are created.
- Refreshed the actual-theme screenshot using original demo copy and documented the
  placeholder SVG attribution.

## [0.1.3] — native hero patterns checkpoint

- Changed the comment-form title to H2 while retaining core reply/cancel hooks.

- Added native Text-led, Split and Centered hero patterns for pages, with an optional
  Hero page template that avoids a duplicate automatic H1. Editable core blocks,
  local image placeholder, shared-token BEM styling and matching editor stylesheet;
  no custom block, frontend JavaScript or form processor. Existing pages are unchanged.

## [0.1.2] — appearance, typography and metadata checkpoint

- Added lightweight excerpt-first automatic meta descriptions for public singular
  pages/posts. Static content fallback is cleaned and trimmed to a word-boundary
  target of 160 characters; protected/private/empty content is omitted. Recognized
  SEO suites suppress theme output; child opt-out/override filters are available.
  No editor fields, stored SEO data, schema, scripts or remote requests were added.

- Grouped compact Search and Appearance icon controls in the header. Appearance
  opens a sun/Light, moon/Dark and monitor/System choice panel with saved preference,
  keyboard access, Escape/outside dismissal and focus return. Icons are local SVG;
  owner palettes and the visitor-switching opt-out remain unchanged.

- Added numeric body-text and individual H1–H6 content-size controls in
  Customizer → Typography. Blank values inherit child defaults; validated values
  output relative rem units and respect browser text enlargement. Authored block
  sizes remain authoritative; navigation and branding sizes are unchanged.

- Added separate Body, Heading and Navigation/interface family controls under
  Customizer → Typography, shared `--htmxpress-font-*` tokens and inherited child
  defaults. Owner selections override child defaults; reset restores inheritance.
  Five system/local stacks require no font downloads or new runtime dependency.
  Block-editor/TinyMCE content styles use the same validated selections; authored
  block/group fonts and native code fonts are preserved.

- Added Light/Dark/System appearance, owner-configurable palettes and optional
  visitor switching. Choices persist across reloads/tabs; owner defaults also
  work without JavaScript. Explicit owner colors override child defaults.
- Normalized component colors to shared semantic CSS variables and custom control
  styles to BEM names, retaining legacy markup aliases and native WordPress classes.
  Added shared spacing/surface primitives and `CSS-CONVENTIONS.md` with child examples.
  Font selection and typography settings remain unchanged.

- Styled Gutenberg content Navigation and Query Loop pagination blocks to match
  the restrained theme interface. Preserved native block interactions, independent
  query parameters, authored colors/font sizes and explicit pagination alignment;
  added a readable mobile Navigation fallback without JavaScript.
- Moved compact navigation to 75rem and synchronized CSS, JavaScript and
  first-paint placeholders. Menu/Search remain grouped beside shrinkable branding;
  the full desktop header no longer wraps Search onto a separate row.
- Refined the native comment form with labels above fields, aligned desktop
  Name/Email columns, a stacked mobile layout, restrained borders, a compact
  resizable comment area, and a navy submit button. CSS is scoped to
  `.comment-respond`; core validation, consent, reply and cancel behavior remain.

## [0.1.1] - 2026-10-31 — user-test checkpoint

- Includes refined primary navigation, numbered pagination and native
  command-palette search with an icon-only trigger and shortcut tooltip.
- Stabilizes the first-paint header layout before deferred menu/search enhancement;
  retains usable JavaScript-disabled and blocked-script fallbacks.
- Recovers Git history and developer checks from the existing GitHub repository
  without replacing the approved local runtime. Packages exclude developer tools.
- Increments parent asset versions to invalidate cached 0.1.0 theme assets.
- Light/dark mode is not included. WordPress.org submission remains on hold.

## Earlier submission preparation and feature changes

- Added header search: a real search form (works without JavaScript) that
  `assets/js/search.js` turns into a native `<dialog>` command palette with live
  suggestions (title, type, link) from the core REST search endpoint. Combobox
  keyboard pattern, Cmd/Ctrl+K when not typing, Escape/Close/backdrop dismissal with
  focus return, loading/empty/error states, "View all results" to the normal search
  page. No dependencies; falls back to the plain form without native dialog. The
  trigger is an icon-only button (name "Search") at all widths, with a translated
  "Search (⌘K)" / "Search (Ctrl+K)" tooltip on hover and keyboard focus.

- Replaced Older/Newer posts links on the blog, archive, and search templates
  with numbered core pagination (`htmxpress_the_posts_pagination()`, pluggable):
  current page with `aria-current`, first/last pages with ellipses, Previous/Next
  with direction-aware arrows, preserved routes and search queries, hidden for a
  single page. Restrained hairline styling, 44px targets, small-screen stacking.

- Added the approved primary navigation: separate translated submenu disclosure
  buttons (parent links stay links), desktop dropdown with inline deeper levels,
  mobile Menu disclosure with 44px+ targets, Escape/outside/tab-out dismissal,
  current-page hairline, reduced motion, RTL-aware logical CSS, and a plain
  nested-list no-JS fallback. New runtime file `assets/js/navigation.js`
  (no dependencies). Empty or unassigned menus no longer print an empty landmark.
- Added locally bundled Anime.js 4.5.0 animate/stagger core with the upstream MIT
  notice, readable source, and integrity-checked reproducible developer build.
- Enabled default branding/menu entrances, once-only below-fold reveals, and
  hover/focus motion; kept primary content readable and native scrolling intact.
- Added live reduced-motion, print, focus, and page-lifecycle cleanup plus the
  `htmxpress_motion_enabled` opt-out and registered child script dependencies.
- Added motion WordPress/browser regression tests and extended ZIP asset gates.
- Fixed advertised wide/full block alignment with responsive, RTL-safe styles.
- Added an actual-theme directory screenshot with original demo-text attribution.
- Added a gettext translation template and developer release/archive checks.
- Updated installation, privacy, extension, release, and testing documentation.
- Kept the existing minimal design and native navigation; HTMX remains deferred.

## [0.1.0] - 2026-10-30
### Added
- Initial Phase 1 release of HTMXPress classic WordPress parent theme.
- Core templates: index.php, header.php, footer.php, single.php, page.php, archive.php, search.php, 404.php, comments.php, searchform.php.
- Template parts: template-parts/content.php.
- Setup, enqueues, accessibility features, skip link, always-visible navigation, and theme.json support.
