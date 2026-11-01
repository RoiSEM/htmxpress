# HTMXPress 0.1.4 — Release Test Results

**Date:** November 1, 2026
**Version:** 0.1.4
**Repository:** `RoiSEM/htmxpress` (branch `main`)

## Summary of Changes since 0.1.3

1. **Performance:** Deferred `assets/js/appearance.js` script enqueueing; added 1-line inlined `<head>` script to prevent wrong-color flash on first paint without blocking render.
2. **Mobile Archive:** Added optional swipe-style post preview layout under **Customizer → Archives**. Supports document-level scroll snapping on mobile viewports (<48rem), Next Post anchor navigation, and fallback to ordinary desktop layouts.
3. **Meta Description Fallback:** Extended `meta-description.php` to generate clean excerpt/tagline fallbacks for category, tag, author, and main blog archive pages.
4. **Footer Customizer Options:** Registered `footer-options.php` for editable footer logo, description, copyright text, and privacy policy link.
5. **Theme Headers:** Added `Theme URI` (`https://github.com/RoiSEM/htmxpress`) and `Author URI` (`https://roisem.com`) to `style.css` for Theme Check compatibility.

## Executed Test Suites & Results

- **CSS Conventions:** 4/4 passed (`tests/css-conventions.py`).
- **PHP Syntax:** All theme PHP files validated (`php -l`).
- **Appearance & Icons Browser Tests:** 100/100 passed (`tests/appearance-icons.cjs` & `tests/appearance-browser.cjs`).
- **Mobile Archive Tests:** 39 browser assertions + 25 integration assertions + 5 opt-out/restore assertions passed.
- **Search Browser Tests:** 65/65 passed (`tests/search-browser.cjs`).
- **Comment Form Browser Tests:** 64/64 passed (`tests/comment-form-browser.cjs`).
- **Responsive Header Tests:** 107/107 passed (`tests/header-responsive.cjs`).
- **Gutenberg Block Tests:** 65/65 passed (`tests/gutenberg-blocks.cjs`).
- **Pagination Browser Tests:** 30/30 passed (`tests/pagination-browser.cjs`).
- **Footer Browser Tests:** 63/63 passed (`tests/footer-browser.cjs`).
- **Theme Check:** 0 ERRORS / 0 WARNINGS. (7 RECOMMENDED items for optional features).

## Deliverables & Installation Artifact

- **ZIP Package:** `/Users/georgeandrews/Documents/HTMXPress/htmxpress-0.1.4.zip`
- **Extracted Verification Directory:** `/Users/georgeandrews/Documents/HTMXPress/release-0.1.4-extracted/htmxpress`
- **Installed Theme Directory:** `/Users/georgeandrews/Projects/htmxpress-local/wp-content/themes/htmxpress`
