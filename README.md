# HTMXPress

A build-free classic WordPress parent theme. HTML first, PHP powered, native CSS.
Version **0.1.0** implements **Phase 1 only**: a working theme foundation, not a
production certification or a directory submission. No HTMX is bundled or loaded yet.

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
script is conditionally loaded on eligible singular pages; the theme adds no scripts.

## Architecture

- `functions.php`: two small, prefixed, child-overridable setup/enqueue functions.
  Setup is deliberately kept here while small; no empty `inc/` modules are created.
- `header.php` / `footer.php`: document shell, core hooks, menu, logo, main landmark.
- `index.php`, `single.php`, `page.php`, `archive.php`, `search.php`, `404.php`:
  standard WordPress template hierarchy and main query. No custom router/endpoints.
- `template-parts/content*.php`: shared post/page/search/empty-state presentation.
- `searchform.php` and `comments.php`: native WordPress form and comment APIs.
- `style.css`: theme metadata plus basic responsive, keyboard-focus, image, form,
  and WordPress content styles. Not the Phase 2 design system.
- `theme.json`: minimal editor layout configuration; this remains a classic theme.
- `assets/css/editor-style.css`: basic editor typography.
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
.site-title { color: #173b52; }
```

The parent automatically enqueues its stylesheet using the **parent's version** and
then the active child's stylesheet using the **child's version**. Do not enqueue the
same files again in child `functions.php`, or use CSS `@import`. Both are ordinary,
unlayered CSS in Phase 1; later child rules of equal specificity override parent rules.
Cascade layers and the CSS-variable public interface are deferred to Phase 2.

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

### Public interfaces and versioning

Current extension points are the `primary` menu location, stylesheet handles
`htmxpress-style` / `htmxpress-child-style`, `htmxpress_setup()` /
`htmxpress_scripts()`, native template paths, and shell classes `.site-header`,
`.site-main`, `.site-footer`, `.entry-content`, `.site-title`. Use WordPress hooks;
there are no custom theme actions or filters yet. Markup beneath a component is not
an immutable interface. No public CSS variables are established in Phase 1.

Use semantic versioning. During 0.x, document incompatible changes in the changelog
and test child overrides before updating client sites. Do not promise a stable 1.x
API before that release. Parent updates replace parent files only, not child files.
The test child in the local test installation is a disposable fixture, **not** the
Phase 4 starter package.

## Development and tests

Edit source directly. No build step. This repository contains developer tests;
`.gitattributes` excludes them from future `git archive` exports. Developer tests are
never included by the theme's runtime. Do not submit a raw repository ZIP to the
Theme Directory. Release packaging and screenshot work remain Phase 6 tasks.

```sh
# Structural checks and PHP syntax, using the same PHP executable as the runner:
php tests/theme_test.php

# WordPress integration against an isolated test site with this theme active:
wp --path=/path/to/test-wordpress eval-file /path/to/htmxpress/tests/wp-integration.php

# HTTP fixtures: JSON keys page, post_1, private, protected, category (WordPress IDs).
# These checks expect the seeded content described in tests/http-smoke.py.
python3 tests/http-smoke.py --base-url http://127.0.0.1:8086 --fixtures /path/to/fixtures.json

# Optional external development tools, not theme dependencies:
phpcs --standard=WordPress --extensions=php --ignore=tests .
wp --path=/path/to/test-wordpress theme-check run htmxpress --format=json
```

See **TEST-RESULTS.md** for the exact local environment, actual results, and limitations.
Only use the fixture suite on an isolated development installation. No database
credentials or administrator passwords belong in this repository.

### Current local installation

- Source: `/Users/georgeandrews/Projects/htmxpress`
- Isolated WordPress: `/Users/georgeandrews/Projects/htmxpress-local`
- Local database: `htmxpress_local`, on MAMP's MySQL server.
- Theme installation: a symlink to the source directory, so changes appear immediately.
- Preview: `http://127.0.0.1:8086` while the development server is running.

MAMP's existing Apache configuration points to a nonexistent volume path. It has
**not** been edited. Testing instead uses MAMP's PHP executable and MySQL, with a
loopback-only PHP development server. To restart the preview after it stops:

```sh
/Applications/MAMP/bin/php/php8.2.0/bin/php -d memory_limit=256M \
  -S 127.0.0.1:8086 -t /Users/georgeandrews/Projects/htmxpress-local
```

MAMP's database must be running. This server is for local development, not production.

## Deferred work

Phase 2: reusable native CSS system, layers, variables, and layout API. Phase 3:
locally bundled, verified HTMX 2.x, initially pagination, retaining native fallback,
focus handling, announcements, errors, and history. No special HTMX response paths
or trust assumptions are introduced in Phase 1. Phase 4: packaged child starter.
Phase 5: broader QA, plugin/browser matrix and measured performance. Phase 6: name
clearance, screenshot, packaging, directory compliance, and explicit publication approval.

## Licensing and attribution

Copyright (C) 2026 George Andrews. GNU GPL v2 or later; full text in `LICENSE`.
Original theme code and CSS; system fonts only; no bundled third-party runtime assets.
The name HTMXPress is provisional and has not been cleared for public release.
