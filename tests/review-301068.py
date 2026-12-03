"""Regression gates for the WordPress.org 0.1.5 review (source and ZIP)."""
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


class ReviewChecks(unittest.TestCase):
    def test_seo_module_is_not_shipped_or_loaded(self):
        self.assertFalse((ROOT / 'meta-description.php').exists())
        self.assertNotIn('meta-description.php', (ROOT / 'functions.php').read_text())

    def test_theme_uri_is_not_private_repository(self):
        style = (ROOT / 'style.css').read_text()
        self.assertNotRegex(style, r'(?m)^Theme URI:')

    def test_header_controls_are_rendered(self):
        header = (ROOT / 'header.php').read_text()
        self.assertIn('display_header_text()', header)
        self.assertIn('get_header_textcolor()', header)

    def test_release_copy_is_current(self):
        style = (ROOT / 'style.css').read_text()
        readme = (ROOT / 'readme.txt').read_text()
        self.assertIn('Version: 0.1.6', style)
        self.assertIn('Version: 0.1.6', readme)
        for text in (style, readme, (ROOT / 'README.md').read_text()):
            self.assertNotIn('meta-description.php', text)
            self.assertNotIn('Phase 1; HTMX enhancements', text)
        self.assertNotIn('User-test checkpoint; not submitted', readme)
        self.assertNotIn('working name', readme)
        self.assertFalse((ROOT / 'assets/js/appearance-early.js').exists())


if __name__ == '__main__':
    unittest.main()
