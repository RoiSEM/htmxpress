=== HTMXPress ===
Contributors: whachawant
Requires at least: 7.1
Tested up to: 7.1
Requires PHP: 8.1
Version: 0.1.5
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

A lightweight classic parent theme with native CSS. No required plugin or build step.

== Description ==
Native WordPress templates, menus, search, pagination, comments, featured images,
custom logo, block editor settings, and child-theme overrides. No required plugin.
Includes refined primary menus, numbered pagination, command-palette search,
light/dark/system appearance controls, native block pattern hero sections, custom
footer identity controls, fallback meta descriptions, and an optional mobile archive
post-preview layout. Default parent motion uses locally bundled Anime.js with
reduced-motion support and a readable no-JavaScript fallback.

== Installation ==
Copy the htmxpress folder to wp-content/themes, then activate HTMXPress.
Assign a menu to Primary Menu in Appearance > Menus. See README.md for development.

== Privacy ==
The theme includes no tracking, remote assets, external fonts, or remote requests.
WordPress and plugins retain their own behavior, including comment avatars.

== Changelog ==
= 0.1.5 =
* Added `custom-header` and `custom-background` theme support.
* Added optional `Footer Widgets` (`sidebar-1`) widget area.
* Registered `Accent Border` (`core/quote`) and `Card Surface` (`core/group`) block styles.

= 0.1.4 =
* Performance optimization: deferred `appearance.js` with zero-flash head script.
* Added optional mobile archive swipe/preview layout under Customizer > Archives.
* Extended automatic fallback meta-descriptions to category, tag, author, and date archives.
* Added Theme URI and Author URI header declarations.
* Customizer footer controls for logo, description, copyright, and privacy page navigation.

= 0.1.3 =
* Native Text-led, Split and Centered hero patterns and optional Hero page template.
* H1/page-title handling, native block editing and shared frontend/editor styles.
* Comment-form title now uses H2.
= 0.1.2 =
* Light/Dark/System palettes and compact Search/Appearance icons.
* Font-family and body/H1–H6 size controls, shared CSS tokens and BEM conventions.
* Refined Gutenberg blocks, responsive header and native comment forms.
* Excerpt-first automatic meta descriptions with SEO-suite opt-out.
= 0.1.1 =
* User-test checkpoint: refined menus, numbered pagination, native search palette,
  and stable initial header layout. Light/dark mode remains future work.
= 0.1.0 =
* Initial classic parent-theme foundation. HTMX and the CSS design system are deferred.

== Resources ==
Original theme code and CSS: Copyright (C) 2026 George Andrews, GPLv2 or later.
Hero placeholder SVG (assets/images/hero-placeholder.svg): original artwork by George Andrews, GPLv2 or later.
System fonts only.
Anime.js 4.5.0 core: Copyright (c) 2025 Julian Garnier, MIT.
Source: https://github.com/juliangarnier/anime
License and readable bundled source: assets/vendor/animejs/; rebuild recipe in its README.md.
Screenshot: Copyright (C) 2026 George Andrews, GPLv2 or later; captured from this theme.
Screenshot demo text: original text by George Andrews, GPLv2 or later.
Translation template: generated from original theme strings, GPLv2 or later.

== Frequently Asked Questions ==
= Does the theme require HTMX or a child theme? =
No. This version is a standalone classic theme with native links and forms.
Optional HTMX enhancements and a packaged child starter are future work.

= How do I customize it? =
Use the Customizer for the site logo, appearance palettes, font families and
body/H1–H6 size controls, alongside native WordPress menus and content settings. Choose Inherit
for child-theme font defaults; preset font stacks require no downloads.
Use a standard child theme for custom CSS, PHP templates, and additional assets.
See README.md for stylesheet order, extension points, and development boundaries.

== Release status ==
User-test checkpoint; not submitted to or approved by WordPress.org.
Automated checks do not guarantee acceptance. The working name remains subject
to author confirmation and WordPress review.
