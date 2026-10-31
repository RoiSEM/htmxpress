"""Public CSS API checks, alongside real browser regression acceptance."""
from pathlib import Path
import re
import unittest
ROOT = Path(__file__).resolve().parent.parent
class CSSConventions(unittest.TestCase):
    def test_components_use_bem_selectors(self):
        css = (ROOT / 'style.css').read_text()
        for old in ['search-toggle', 'search-dialog', 'search-result-title', 'submenu-toggle', 'menu-toggle-bars', 'pagination-arrow']:
            self.assertNotRegex(css, r'\.' + old + r'(?![\w-])')
        for name in ['.site-search__toggle', '.site-search__dialog', '.main-navigation__toggle', '.pagination__arrow', '.appearance-switcher__control']:
            self.assertIn(name, css)
    def test_colors_use_one_public_namespace(self):
        css = (ROOT / 'style.css').read_text()
        self.assertNotRegex(css, r'--(?:nav|sr|pg|form)-')
        without_primitives = re.sub(r':root\s*\{[^}]+\}', '', css)
        self.assertNotRegex(without_primitives, r'#[a-fA-F0-9]{3,8}\b')
        definitions = set(re.findall(r'(--htmxpress-[\w-]+)\s*:',css))
        references = set(re.findall(r'var\((--htmxpress-[\w-]+)',css))
        self.assertEqual(references - definitions, set())
    def test_typography_uses_shared_role_tokens(self):
        css = (ROOT / 'style.css').read_text()
        for role in ['body', 'heading', 'navigation']:
            self.assertIn('--htmxpress-font-' + role + ':', css)
            self.assertIn('var(--htmxpress-font-' + role + ')', css)
        for declaration in re.findall(r'(?m)^\s*font-family:([^;]+);', css):
            self.assertTrue(declaration.strip().startswith('var(--htmxpress-font-'), declaration)
        self.assertIn('var(--htmxpress-font-body,', (ROOT / 'assets/css/editor-style.css').read_text())
    def test_editor_uses_semantic_fallback(self):
        self.assertIn('var(--htmxpress-color-text,', (ROOT / 'assets/css/editor-style.css').read_text())
if __name__ == '__main__': unittest.main()
