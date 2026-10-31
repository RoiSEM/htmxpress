# Changelog

All notable changes to this project will be documented in this file.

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
