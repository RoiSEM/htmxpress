# HTMXPress CSS conventions

This is the shared parent/child contract. Use native, build-free CSS: **semantic
custom properties + BEM component names + WordPress's native class names**.
There is no Bootstrap, Tailwind, utility generator, or runtime CSS dependency.

## 1. Naming

- A block is an independent component: `.project-card`, `.appearance-switcher`.
- An element belongs to it: `.project-card__title`, `.appearance-switcher__control`.
- A modifier changes its presentation: `.project-card--featured`.
- Temporary JavaScript states use `is-*`: `.is-open`, `.is-enhanced`,
  `.is-tooltip-dismissed`. Keep ARIA attributes synchronized with real state.
- JavaScript hooks use `data-*` attributes or IDs where appropriate. Do not make
  business behavior depend on arbitrary visual utility classes.
- Keep WordPress-owned classes such as `.entry-content`, `.sub-menu`,
  `.page-numbers`, `.current-menu-item`, `.comment-form`, and `.wp-block-*` intact.
  These are compatibility adapters, not exceptions to rename in generated HTML.
- Existing shell blocks stay `.site-header`, `.site-branding`, `.main-navigation`,
  `.site-main`, `.site-footer`, `.site-search`, and `.pagination`.

The parent now styles custom controls using `.main-navigation__toggle`,
`.main-navigation__panel`, `.main-navigation__submenu-toggle`,
`.main-navigation__submenu-icon`, `.site-search__toggle`, `.site-search__dialog`,
`.site-search__result`, and `.pagination__arrow`. Old custom class names remain in
markup as compatibility aliases; new child CSS must use the canonical BEM names.
Do not add a second competing styling vocabulary for the same component.

## 2. Color API

Components consume **active semantic tokens**, never duplicate literal palettes:

| Active variable suffix | Purpose |
| --- | --- |
| `background` | Page canvas |
| `surface` | Fields, dropdowns, dialogs |
| `text` | Primary text |
| `secondary` | Navigation and secondary text |
| `muted` | Metadata and supporting text |
| `link` | Content links |
| `accent` | Buttons and keyboard focus |
| `on-accent` | Text on accent-colored buttons |
| `highlight` | Current page/item indicator |
| `wash` | Hover surface |
| `highlight-wash` | Selected search result surface |
| `border` | Dividers |
| `border-strong` | Control outlines |

Prefix every suffix above with `--htmxpress-color-`, for example
`var(--htmxpress-color-text)`. The appearance system resolves those from matching
`--htmxpress-light-*` or `--htmxpress-dark-*` palette primitives on the root.
**Define palette primitives on `:root`**, not only on a descendant component:
resolved root variables are inherited values, not functions re-evaluated in children.

### Child branding example

```css
/*
Theme Name: Example Client
Template: htmxpress
Version: 0.1.0
*/
:root {
    --htmxpress-light-background: #fffaf2;
    --htmxpress-light-link: #784416;
    --htmxpress-light-accent: #784416;
    --htmxpress-light-on-accent: #ffffff;
    --htmxpress-dark-background: #201a15;
    --htmxpress-dark-surface: #2c251e;
    --htmxpress-dark-link: #f2c08d;
    --htmxpress-dark-accent: #f2c08d;
    --htmxpress-dark-on-accent: #201a15;
}

.project-card {
    padding: var(--htmxpress-space-6);
    color: var(--htmxpress-color-text);
    background: var(--htmxpress-color-surface);
    border: 1px solid var(--htmxpress-color-border);
    border-radius: var(--htmxpress-radius-md);
}

.project-card__title {
    margin-block: 0 var(--htmxpress-space-2);
}

.project-card__link {
    color: var(--htmxpress-color-link);
}
```

The same child component works in light, dark, and system mode. Do not duplicate
the switcher, enqueue parent/child CSS again, use `@import`, or add JS to recolor
individual components.

### Cascade and owner control

Color precedence is **parent defaults → child defaults → explicitly saved owner
colors**. Customizer values are emitted after the active theme stylesheet using
`:root`. An empty/reset color emits no override and restores inherited branding.
Use root palette variables rather than higher-specificity mode rules or
`!important`, which would prevent owner controls from overriding child defaults.
WordPress stores Customizer settings per active theme, including each child.
Existing authored Gutenberg colors are intentional content choices and are not
forcibly recolored; check these when adding dark mode to existing content.

## 3. Layout and surfaces

- `--htmxpress-space-{1,2,3,4,5,6,8,10,12}` correspond to
  `{0.25,0.5,0.75,1,1.25,1.5,2,2.5,3}rem`.
- `--htmxpress-control-size` is the shared 44px minimum control target. Do not
  reduce it in child themes; content and translated labels may require more room.
- Radius tokens: `--htmxpress-radius-sm`, `-md`, `-lg` (3px, 4px, 6px).
- Layout tokens: `--htmxpress-content-width` (56rem), `--htmxpress-wide-width`
  (64rem). These describe frontend layout; editor layout remains in `theme.json`.
- Surface tokens: `--htmxpress-shadow-dropdown`, `--htmxpress-shadow-dialog`,
  `--htmxpress-backdrop`.
- Prefer logical properties (`padding-inline`, `margin-block`, `inset-inline-end`)
  and flexible layouts. Avoid fixed page widths.
- Media queries retain literal breakpoints because CSS custom properties do not
  work in media-query conditions. Keep the compact header's `75rem` query aligned
  with `navigation.js`; search-dialog sizing separately changes at `60rem`.

Use palette literals only in token declarations; `transparent`, `currentColor`,
and inherited colors are valid component values.

## Typography API

Three shared root tokens control font families independently:

| Token | Role and default |
| --- | --- |
| `--htmxpress-font-body` | Body text; `system-ui, sans-serif` |
| `--htmxpress-font-heading` | Headings and site title; follows the body font by default |
| `--htmxpress-font-navigation` | Menus, pagination, search and form interface; existing humanist sans stack |

Set these on `:root` in child CSS, just like palette primitives. For example:

```css
:root {
    --htmxpress-font-body: Georgia, "Times New Roman", serif;
    --htmxpress-font-heading: var(--htmxpress-font-body);
    --htmxpress-font-navigation: system-ui, sans-serif;
}
```

Owners use **Appearance → Customize → Typography** to select each role from
System Sans, Humanist Sans (Avenir / Segoe UI), Classic Sans (Arial), Serif
(Georgia), or Monospace. These are local/system stacks, not downloaded webfonts;
the available face varies by device. **Inherit theme / child-theme default** emits
no owner override. Font size, weight, line height and existing spacing are not
changed by these family selectors.

Precedence is parent defaults → child defaults → explicitly saved owner choices.
The same family choices apply in both light and dark mode. Authored Gutenberg
font-family choices, including fonts inherited from authored groups, remain in
control. Code blocks keep their native monospace presentation.

Block-editor and TinyMCE content styles receive the same validated owner choices;
admin chrome is not restyled. Child themes with custom editor font defaults must
register their editor CSS with `add_editor_style()` and define the same tokens.
Editor defaults are low-specificity so child editor tokens can override them.
A child may supply licensed local font files using its own `@font-face` rules and
these tokens; the parent does not upload fonts, contact a font service, or manage
a font library.

## Font-size controls

In **Appearance → Customize → Typography**, set body text size and individual
H1–H6 content-heading sizes. Leave a field blank to inherit parent/child defaults.
Body accepts whole values 12–32; headings accept 12–96. The px labels use a 16px
reference; saved values are emitted as relative `rem` units, not a fixed root size,
so browser text preferences remain effective. Navigation/branding keep their
component sizes. Authored block and group sizes remain authoritative.

Child defaults use `--htmxpress-font-size-body` and
`--htmxpress-font-size-h1` through `--htmxpress-font-size-h6` on `:root`, with the
same parent → child → saved owner precedence. Example:

```css
:root {
    --htmxpress-font-size-body: 1.125rem;
    --htmxpress-font-size-h2: 2.25rem;
}
```

## Hero pattern API

Native page patterns live in `patterns/hero-{text-led,split,centered}.php` and use
only core blocks. `hero.php` registers their inserter category and checks for a
content H1. `template-hero.php` is an optional page template; normal pages keep
normal title rendering. A static H1 or core Post Title block with level 1 suppresses
the extra automatic title only in that template. Do not add a second H1 when
customizing the patterns; reusable/plugin-generated headings need explicit checking.

Style hooks: `.hero`, `.hero--editorial`, `.hero--split`, `.hero--centered`,
`.hero__title`, `.hero__eyebrow`, `.hero__description`, `.hero__actions`,
`.hero__columns`, `.hero__copy`, `.hero__media`. Presentation lives in
`assets/css/hero.css`, after parent base styles and before child CSS. No hero JS.
Use shared palette/font variables; optional `--htmxpress-hero-title-size` controls
the fluid headline default. A saved owner H1 size overrides that default in both
frontend and editor. Direct authored block controls still take precedence.

Child template overrides follow the normal paths, including
`template-parts/content-hero.php`. Child styles should not require copying a pattern;
inserted patterns are ordinary saved blocks and can be edited independently.
The bundled image is an original decorative placeholder, not client photography.
Replace it or replace that column's content with an installed form plugin's block;
form validation/submission remain outside the parent theme.

## 4. File organization and formatting

Keep the installable theme build-free. `style.css` owns the theme metadata, public
primitives, zero-specificity mode resolution, base elements, scoped WordPress and
BEM components, responsive/enhanced states, and print fallback. Component media
queries may sit beside their component rather than in an unrelated override file.
Editor-only base styling stays in `assets/css/editor-style.css` and supplies
semantic fallbacks without following a visitor's saved browser preference.

Use tabs for indentation, one declaration per line, lowercase kebab-case names,
and blank lines between rules. Group declarations by layout/position, dimensions
and spacing, typography, color/surface/border, then effects/interaction. Keep new
selectors shallow; use `:where()` for defaults that author settings must override.
Do not use IDs for new styling or blanket `!important`. The print-only hiding rule
is an explicit exception to suppress visitor controls.

## 5. Appearance behavior

In **Appearance → Customize → Appearance and colors**, owners can set Light,
Dark, or System as the default, disable visitor switching, and edit both palettes.
The header pairs a Search magnifier with an Appearance icon. The appearance
button shows the selected sun, moon or monitor and opens labelled Light/Dark/System
buttons. Each target is at least 44px. The panel uses ordinary button/Tab behavior,
Escape returns focus, and outside click or focus departure closes it. A hidden
native select remains only as a backwards-compatible state adapter; new UI tests
must exercise the real icon buttons (`tests/appearance-icons.cjs`).
The visitor's valid choice is stored in local storage and
synchronizes other open tabs. System mode responds to live device changes through
CSS. If switching is disabled, the owner's default wins over saved visitor choices.

Fixed owner modes and system colors work without JavaScript. A blocked appearance
script leaves no dead visible selector. Storage denial still permits session-only
switching. Print uses the light palette and hides the selector. Use readable,
contrasting palettes; arbitrary owner-selected colors cannot guarantee contrast.

## 6. Acceptance before shipping child themes

Run the CSS contract checks and browser acceptance against the actual installed
theme. Verify both palettes, system changes, persistence, keyboard access, mobile
layout, menus, search, forms, authored block colors, print, disabled switching,
no-JS/blocked-script behavior, and parent/child color precedence. Preserve the
site's content, logo, menus, and settings. Developer fixtures must stay reversible
and outside the installable artifact.
