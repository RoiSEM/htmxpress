# HTMXPress

A build-free classic WordPress parent theme. HTML first, PHP powered, native CSS.
The **0.1.4 release** includes refined navigation, numbered pagination,
local command-palette search, compact Search/Appearance icons, Light/Dark/System
palettes, font-family and body/H1–H6 size controls, excerpt-first automatic
meta-description fallbacks for singular pages and archives, native Text-led, Split
and Centered hero patterns, custom footer options, and an optional mobile post-preview layout.
Default parent motion uses locally bundled Anime.js with reduced-motion support.

## Requirements and installation

- WordPress 7.1 or later; tested on 7.1.4.
- PHP 8.1 or later; integration and HTTP checks executed on 8.1.13 and 8.2.0.
- No required plugin, Node.js, npm, compilation, CDN, external font, or CSS framework.

Copy this directory as `wp-content/themes/htmxpress`, then activate **HTMXPress**.
Create and assign a menu to **Primary Menu** in Appearance → Menus. Without an
assigned menu the navigation has no links; content and the site-home link still work.
Set the site logo in the Customizer. Reading and permalink settings remain native
WordPress settings. Search, pagination, menus, comments, and post navigation use
ordinary HTML links/forms and work without JavaScript. WordPress's own comment-reply
script is conditionally loaded on eligible singular pages. The parent additionally
loads its local Anime.js core and default motion initializer with deferred footer
scripts. Motion is progressive enhancement, not a navigation dependency.

## Architecture

- `functions.php`: prefixed, child-overridable setup/enqueue functions, the early
  header-enhancement capability marker, and the core pagination wrapper.
  Appearance state and Customizer settings live in the focused `appearance.php` module.
  `typography.php` owns validated family presets, role controls and editor-content styles.
- `header.php` / `footer.php`: document shell, core hooks, menu, logo, main landmark.
- `index.php`, `single.php`, `page.php`, `archive.php`, `search.php`, `404.php`:
  standard WordPress template hierarchy and main query. No custom router/endpoints.
- `template-parts/content*.php`: shared post/page/search/empty-state presentation.
- `searchform.php` and `comments.php`: native WordPress form and comment APIs.
- `style.css`: theme metadata plus basic responsive, keyboard-focus, image, form,
  and WordPress content styles, semantic color/layout tokens and BEM control styles.
  Top-level wide/full content blocks can extend beyond the text column on large
  screens while retaining outer page gutters; on small screens they fit the column.
- `theme.json`: minimal editor layout configuration; this remains a classic theme.
- `assets/css/editor-style.css`: basic editor typography.
- `assets/js/motion.js`: default parent motion, reduced-motion/print cleanup, and
  below-fold reveals without pre-hiding content.
- `assets/vendor/animejs/`: pinned Anime.js 4.5.0 `animate`/`stagger` browser core,
  readable matching source, MIT license, and reproducible-build attribution.
- `languages/htmxpress.pot`: gettext translation template; text domain `htmxpress`.
- `tests/`: developer-only static, integration, HTTP, and recorded verification results.

The parent intentionally registers no widgets, custom post types, custom blocks,
business settings, tracking, update client, or companion-plugin functionality.

## Child themes and extension points

A child needs its own `style.css` header, for example:

```css
/*
Theme Name: Example Client
Template: htmxpress
Version: 0.1.0
*/
:root { --htmxpress-light-link: #173b52; }
```

The parent automatically enqueues its stylesheet using the **parent's version** and
then the active child's stylesheet using the **child's version**. Do not enqueue the
same files again in child `functions.php`, or use CSS `@import`. Both are ordinary,
unlayered CSS; later child rules of equal specificity override parent rules.
Public semantic variables and BEM naming are defined in `CSS-CONVENTIONS.md`.
Explicitly saved Customizer colors follow the active stylesheet and override
child palette defaults. Resetting a color restores the inherited default.

Copy `page.php` or any `template-parts/content*.php` into the same relative child path
to override it. WordPress resolves child files first. Parent-specific setup is loaded
from the parent; child `functions.php` extends it rather than replacing it.

Use ordinary WordPress hooks in child `functions.php`. For example:

```php
function clienttheme_adjust_setup() {
    remove_theme_support( 'custom-logo' );
}
add_action( 'after_setup_theme', 'clienttheme_adjust_setup', 11 );
```

Use `wp_enqueue_scripts` at priority 20 for additional child assets; depend on
`htmxpress-child-style` when that stylesheet must load first. New client components
can be child template parts loaded through `get_template_part()`. Features that must
survive a theme change belong in plugins, not this parent or a child.

### Default parent motion

Motion is enabled by default: branding and menu items settle into place, eligible
below-fold entry headers/content headings/images reveal once, and navigation and
buttons have hover/focus microinteractions. The initial main content, headings,
and featured images are not hidden or delayed behind animation. Existing layout,
typography, native scrolling, links, and forms are preserved; this milestone is
the first motion layer, not the complete visual redesign.

Reduced-motion preferences (including live changes) and print disable effects.
Moving elements restore their prior inline styles on completion or keyboard
focus. Unavailable JavaScript, Anime.js, or IntersectionObserver leaves static
readable content. No scroll hijacking, perpetual effects, or CDN requests.

To disable the default motion from a child theme, without editing the parent:

```php
add_filter( 'htmxpress_motion_enabled', '__return_false' );
```

Both script handles remain registered. A child script can depend on
`htmxpress-anime` to use `window.HTMXPressAnime.animate` and `.stagger`, or on
`htmxpress-motion` when it needs the default initializer to run first. Register
child assets on `wp_enqueue_scripts` at priority 20. Do not load another copy of
the engine. Registration alone does not request it; disabling parent motion loads
neither script unless another script explicitly depends on one of them. The
default initializer activates the `.htmxpress-motion` enhancement class; its CSS
interactions are inactive when parent motion is disabled.

This core bundle intentionally does not expose the complete Anime.js API.
Additional modules and the packaged child starter are deferred. See the vendor
README for the pinned package, license, and developer-only rebuild command. Site
installation still needs no Node.js or compilation.

### Public interfaces and versioning

Current extension points are the `primary` menu location, stylesheet handles
`htmxpress-style` / `htmxpress-child-style`, `htmxpress_setup()` /
`htmxpress_scripts()`, native template paths, and shell classes `.site-header`,
`.site-main`, `.site-footer`, `.entry-content`, `.site-title`. Use WordPress hooks;
the added `htmxpress_motion_enabled` filter and `htmxpress-anime` /
`htmxpress-motion` script handles are the motion extension points. Markup beneath a component is not
an immutable interface. Public CSS tokens and canonical component selectors
are now documented in `CSS-CONVENTIONS.md`; legacy custom classes remain aliases.

Use semantic versioning. During 0.x, document incompatible changes in the changelog
and test child overrides before updating client sites. Do not promise a stable 1.x
API before that release. Parent updates replace parent files only, not child files.
The test child in the local test installation is a disposable fixture, **not** the
Phase 4 starter package.

## Typography

Use Appearance → Customize → Typography for separate Body, Heading and
Navigation/interface font families. Choose Inherit to retain parent/child defaults,
or select a system/local Sans, Humanist Sans, Classic Sans, Serif or Monospace stack.
These controls make no external font requests. Available faces vary by device.
The shared `--htmxpress-font-body`, `--htmxpress-font-heading` and
`--htmxpress-font-navigation` tokens follow the same parent → child → saved owner
precedence as colors. Authored Gutenberg fonts stay intact. Block editor and
TinyMCE content receive the selected families without restyling admin chrome.
See CSS-CONVENTIONS.md for child and editor-default examples.

## Performance optimization — deferred appearance script

Unreleased working-tree addition: `appearance.js` is now loaded with `defer` in the
footer (`data-wp-strategy="defer"`), removing it as a render-blocking request in Lighthouse.
To eliminate wrong-color flash before initial paint, a tiny 1-line script is inlined in `<head>`
to read `localStorage` immediately. All appearance switching and icon controls remain fully functional.

## Mobile archive trial

Unreleased working-tree addition: **Appearance → Customize → Archives → Use
swipe-style post previews on mobile**. Off by default for new sites. When enabled,
the blog and category/tag/author/date archives use native document scrolling and
proximity snapping at widths up to 48rem. Each preview fills at least one screen;
long text grows rather than clipping. Featured images use existing post media.
Read article links and the original numbered pagination remain ordinary links.
Next post links are native anchors within the current page, not an infinite feed.
Desktop layout, singular posts/pages, search and custom post-type archives are
unchanged. Reduced-motion preferences disable snapping. No additional JavaScript,
autoplay, carousel library or companion plugin is required. Child template overrides
remain authoritative; custom post templates can opt into the `.archive-card` markup.

The option is enabled only on the local trial site; disable it to restore the ordinary
mobile listing. This is a user-test checkpoint, not a published release.

## Footer

Unreleased working-tree addition: **Appearance → Customize → Footer** controls the
optional site logo, short description and copyright text. Description defaults to
the site tagline; turn it off to hide. Blank copyright defaults to the current year
and site name. Inputs are plain text, not HTML or shortcodes.

Assign a menu to **Footer Menu** in Appearance → Menus for optional one-level links.
No empty navigation landmark or fallback page list appears when unassigned. The
privacy link uses **Settings → Privacy** and appears only when core returns a
published privacy-page URL. The theme does not create a policy or legal content.

Footer uses `.site-footer__*` BEM elements and the shared color/font/layout tokens.
Existing header menu, logo, page content and privacy settings are not changed.

## Hero patterns

The parent supplies three native page patterns under **Patterns → HTMXPress Heroes**:
**Hero — Text-led**, **Hero — Split**, and **Hero — Centered**.

1. Edit a page (including the page assigned as the homepage), select the **Hero page**
   template in the page settings, and insert one of the patterns at the top.
2. The Post Title block uses that page's title as an H1. For a different headline,
   remove the Post Title block and insert a native Heading block set to H1;
   keep the `hero__title` class under Advanced → Additional CSS class(es).
3. Edit the supporting copy, button labels and **button link destinations**. Pattern
   buttons deliberately have no default URL—set real destinations or remove them.
4. For Split, replace the bundled decorative placeholder using the Image block's
   Replace control and add useful alt text for meaningful images. You can remove
   the image and insert a form plugin's block in that column instead. The theme does
   not build, validate or submit forms, and no form plugin is required for the patterns.
5. Keep only one page-level H1. The Hero template suppresses the automatic page
   title when it detects a static H1 or an explicitly H1 Post Title block in content.
   If there is no such H1—or the page is password-protected—it keeps normal page
   rendering. The regular page template is unchanged. Reusable/synced blocks and
   plugin-generated headings are not resolved by this static check.

Patterns remain ordinary editable blocks, not locked layouts or a required plugin.
The Hero template does not automatically repeat the featured image above hero content.
A page with no authored hero/H1 still gets the normal title/featured-image fallback.
Existing pages, homepage assignment, menus and site settings are not changed.

Hero styles live in `assets/css/hero.css`, load before the child's stylesheet, and
use `.hero`, `.hero--editorial`, `.hero--split`, `.hero--centered` and `.hero__*`
classes. Shared light/dark/font tokens are inherited. Default hero headlines are
fluid; a saved H1 size also sets `--htmxpress-hero-title-size`. A child may override
that token as a default, just like the other typography primitives. Authored inline
block controls remain available. Editor presentation uses the same hero stylesheet;
children can register matching editor overrides with `add_editor_style()`.

## Automatic meta descriptions

`meta-description.php` supplies a small fallback for publicly viewable published
singular content, including a static front page. It prefers a manually supplied
excerpt, otherwise reads static content text. HTML/block markup and shortcode
content are removed, entities/whitespace normalized, and long text trimmed at a
word boundary to a 160-character editorial target. Google may show another snippet.
Dynamic blocks, synced/reusable blocks and custom blocks are not rendered for
metadata. A page composed only of those may have no description unless it has an
excerpt or child override. No excerpt editor control is added to Pages.

Protected/private/unpublished/empty content, previews, feeds, embeds, archives,
search results and subsequent content pages do not get this fallback. No title,
canonical, robots, schema, Open Graph, SEO fields or stored data are changed.
A posts-index homepage is not singular and intentionally gets no description.

Yoast, Rank Math, AIOSEO and SEOPress presence disables theme description output.
Other integrations can opt out in child `functions.php`:

```php
add_filter( 'htmxpress_meta_description_enabled', '__return_false' );
```

Or customize text per eligible post; output is cleaned, trimmed and attribute-escaped:

```php
add_filter( 'htmxpress_meta_description', function ( $text, $post ) {
    return $text; // Replace with a client-specific summary, or '' to omit.
}, 10, 2 );
```

The theme does not inspect arbitrary other head output for duplicates. Keep one
metadata owner; use the opt-out when another unrecognized integration emits them.
Suite-presence tests simulate provider constants; full real-plugin interoperability
is not certified. No frontend assets or external requests are added.

## Development and tests

Edit source directly. No build step. This repository contains developer tests;
`.gitattributes` excludes them from future `git archive` exports. Developer tests are
never included by the theme's runtime. Do not submit a raw repository ZIP to the
Theme Directory. Test the exact extracted release ZIP, not only the source tree.

```sh
# Structural checks and PHP syntax, using the same PHP executable as the runner:
php tests/theme_test.php

# WordPress integration against an isolated test site with this theme active:
wp --path=/path/to/test-wordpress eval-file /path/to/htmxpress/tests/wp-integration.php
wp --path=/path/to/test-wordpress eval-file /path/to/htmxpress/tests/motion-integration.php

# Optional developer browser runner; Playwright/Chrome are external tools:
HTMXPRESS_PLAYWRIGHT=/path/to/playwright CHROME_PATH=/path/to/chrome \
  node tests/motion-browser.cjs http://127.0.0.1:8086 /path/to/evidence

# HTTP fixtures: JSON keys page, post_1, private, protected, category (WordPress IDs).
# These checks expect the seeded content described in tests/http-smoke.py.
python3 tests/http-smoke.py --base-url http://127.0.0.1:8086 --fixtures /path/to/fixtures.json

# Screenshot, metadata, attribution, and exact archive contents:
python3 tests/release_check.py --zip /path/to/htmxpress.zip

# Optional external development tools, not theme dependencies:
phpcs --standard=WordPress --extensions=php --ignore=tests .
wp --path=/path/to/test-wordpress theme-check run htmxpress --format=json
```

See **CHECKPOINT-TEST-RESULTS.md** in the developer repository for the 0.1.1
verification and remaining release boundaries. **TEST-RESULTS.md** and
**MOTION-TEST-RESULTS.md** preserve earlier baseline evidence.
Those reports and developer tests are intentionally omitted from installable ZIPs.
Only use the fixture suite on an isolated development installation. No database
credentials or administrator passwords belong in this repository.

### Development boundaries

Keep the theme repository separate from a disposable WordPress installation.
Install a regular copy in the test site; never symlink the canonical checkout
into a theme-upload replacement target. Use an extracted candidate for release checks. Use loopback-only development servers;
the theme does not supply a web server, database, or cache. Never run fixture
creation or destructive test setup against a client or production site.

Automated accessibility scans and a perfect Lighthouse score do not establish
complete conformance or directory approval. This theme does not claim the
`accessibility-ready` tag. Staging-test parent updates with existing child themes;
no custom update service or automatic client deployment is supplied.

## Deferred work

The current checkpoint combines the approved menu, pagination, search and CLS
updates with the existing Anime.js default motion, preserving the WordPress.org
distribution objective. The developer checkout's `PLAN.md` preserves historical
direction; current verification boundaries are in `CHECKPOINT-TEST-RESULTS.md`.
Both developer documents are excluded from installable releases.

The native color/spacing variables and CSS conventions have been introduced;
family controls now cover body/headings/navigation and editor content;
body/H1–H6 size controls are also included. Additional typography/weight controls,
font-library management, further layout API work and
any cascade-layer migration remain separate milestones. Phase 3:
locally bundled, verified HTMX 2.x, initially pagination, retaining native fallback,
focus handling, announcements, errors, and history. No special HTMX response paths
or trust assumptions are introduced in Phase 1. Phase 4: packaged child starter.
The historical submission candidate does not certify these unreleased additions.
Later changes require fresh QA and release checks. Public submission
remains a separate action requiring the author's approval.

## Licensing and attribution

Copyright (C) 2026 George Andrews. GNU GPL v2 or later; full text in `LICENSE`.
Original theme code and CSS; system fonts only. Anime.js 4.5.0 core is copyright
(c) 2025 Julian Garnier, MIT; see `assets/vendor/animejs/LICENSE.md` and its README
for attribution, source, and the verified package/rebuild recipe.
`screenshot.png` is an actual 1200 × 900 capture of this theme with original demo
text by George Andrews, distributed under GPLv2 or later. No stock photography,
bundled font files, marketing overlays, or plugin-only features are depicted.
The name HTMXPress is provisional and has not been cleared for public release.

### Primary navigation

`header.php` renders `wp_nav_menu()` for the `primary` location into
`#site-navigation > .menu-panel > ul.menu` and omits the landmark when no menu is
assigned or the menu is empty. `assets/js/navigation.js` (registered as
`htmxpress-navigation`, deferred, no dependencies, enqueued only when a primary
menu is assigned) adds a mobile Menu button and a separate submenu button after
each parent link, with translated labels from `data-menu-label` and
`data-submenu-label`. Without JavaScript, every link stays visible as nested
lists. All navigation CSS is scoped to `.main-navigation`.

```sh
# Header stability plus focused desktop/mobile menu usability checks:
HTMXPRESS_PLAYWRIGHT=/path/to/playwright CHROME_PATH=/path/to/chrome \
node tests/cls-browser.cjs http://site/lorem-ipsum/ /evidence
```

The earlier full navigation-browser runner was not recovered; this checkpoint's
focused menu checks do not substitute for exhaustive menu/device acceptance.

### Archive pagination

`index.php`, `archive.php`, and `search.php` call the pluggable
`htmxpress_the_posts_pagination()`, a thin wrapper around core
`the_posts_pagination()` (`mid_size` 1, `end_size` 1, translated labels). Core
keeps routes and query strings, marks the current page with `aria-current`, and
prints nothing for a single page. Child themes can override the function or use
the core `navigation_markup_template` / `paginate_links` filters. Styles are scoped
to `.pagination`; no JavaScript is involved.

```sh
# Read-only browser acceptance against a local site with enough posts:
HTMXPRESS_PLAYWRIGHT=/path/to/playwright CHROME_PATH=/path/to/chrome \
node tests/pagination-browser.cjs http://site /evidence
```

### Header search palette

`header.php` prints the normal `get_search_form()` (child themes can still override
`searchform.php`) inside `.site-search`, with a JSON `data-search-config` holding
`rest_url( 'wp/v2/search' )`, `home_url()`, public post type labels, and translated
strings. `assets/js/search.js` (enqueued as `htmxpress-search`, deferred, no
dependencies) moves that form into a native `<dialog>` when `showModal` is
available. It fetches nothing until the user types 2+ characters, then queries the
core endpoint (`per_page=8`, `_fields=id,title,url,type,subtype`) with a debounce,
`AbortController`, and stale-response guard. Results render with `textContent` only,
and only http(s) URLs on the site's own origin are shown. The core endpoint returns only
published, publicly searchable content to anonymous visitors; no custom endpoint is added.

```sh
# Read-only browser acceptance (intercepted states are labelled as simulations):
HTMXPRESS_PLAYWRIGHT=/path/to/playwright CHROME_PATH=/path/to/chrome \
node tests/search-browser.cjs http://site /evidence
```
