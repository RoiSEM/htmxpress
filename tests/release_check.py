"""Release gates for the standalone theme (stdlib only).

Run: python3 tests/release_check.py [--zip /path/to/htmxpress.zip]
These developer checks are excluded from the installable theme.
"""
import argparse
from pathlib import Path, PurePosixPath
import re
import struct
import unittest
import zipfile

ROOT = Path(__file__).resolve().parent.parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--zip', dest='archive')
args, unittest_args = parser.parse_known_args()


def release_paths():
    """Explicit runtime/documentation set, never workstation or test artifacts."""
    fixed = [ROOT / name for name in (
        'style.css', 'theme.json', 'readme.txt', 'README.md', 'CHANGELOG.md',
        'LICENSE', 'screenshot.png', 'CSS-CONVENTIONS.md',
    )]
    return sorted(fixed + list(ROOT.glob('*.php'))
                  + list((ROOT / 'template-parts').glob('*.php'))
                  + list((ROOT / 'patterns').glob('*.php'))
                  + list((ROOT / 'assets/images').glob('*.svg'))
                  + list((ROOT / 'assets').rglob('*.css'))
                  + list((ROOT / 'assets').rglob('*.js'))
                  + list((ROOT / 'assets/vendor').rglob('*.md'))
                  + list((ROOT / 'languages').glob('*.pot')))


class ReleaseChecks(unittest.TestCase):
    def test_hero_patterns_template_and_placeholder_ship(self):
        paths = {path.relative_to(ROOT).as_posix() for path in release_paths()}
        self.assertTrue({'hero.php', 'template-hero.php', 'template-parts/content-hero.php',
                         'patterns/hero-text-led.php', 'patterns/hero-split.php',
                         'patterns/hero-centered.php', 'assets/css/hero.css',
                         'assets/images/hero-placeholder.svg'}.issubset(paths))

    def test_motion_assets_and_license_are_packaged(self):
        paths = {path.relative_to(ROOT).as_posix() for path in release_paths()}
        self.assertTrue({
            'assets/js/motion.js',
            'assets/js/navigation.js',
            'assets/js/search.js',
            'assets/vendor/animejs/anime-core.min.js',
            'assets/vendor/animejs/anime-core.js',
            'assets/vendor/animejs/LICENSE.md',
        }.issubset(paths), 'Runtime, readable source, and MIT notice must ship together')

    def test_screenshot_is_compliant_png(self):
        image = ROOT / 'screenshot.png'
        self.assertTrue(image.is_file(), 'The actual theme screenshot is missing')
        data = image.read_bytes()
        self.assertEqual(data[:8], b'\x89PNG\r\n\x1a\n')
        width, height = struct.unpack('>II', data[16:24])
        self.assertGreater(width, 0)
        self.assertGreater(height, 0)
        self.assertLessEqual(width, 1200)
        self.assertLessEqual(height, 900)
        self.assertEqual(width * 3, height * 4)

    def test_screenshot_attribution_is_documented(self):
        readme = (ROOT / 'readme.txt').read_text()
        self.assertRegex(readme, r'(?im)^Screenshot:.*George Andrews.*GPL')

    def test_metadata_versions_and_requirements_match(self):
        style = (ROOT / 'style.css').read_text()
        readme = (ROOT / 'readme.txt').read_text()
        def extract(text, key):
            match = re.search(r'^' + re.escape(key) + r':\s*(.+)$', text, re.M)
            self.assertIsNotNone(match, key)
            return match.group(1).strip() if match else ''
        for key in ('Version', 'Requires at least', 'Requires PHP', 'Tested up to'):
            self.assertEqual(extract(style, key), extract(readme, key), key)
        self.assertRegex(style, r'(?m)^Text Domain: htmxpress$')

    def test_release_docs_do_not_claim_missing_test_report(self):
        readme = (ROOT / 'README.md').read_text()
        if 'TEST-RESULTS.md' in readme:
            self.assertTrue((ROOT / 'TEST-RESULTS.md').is_file(), 'README points to a missing verification report')

    @unittest.skipUnless(args.archive, 'Pass --zip to validate the exact deliverable')
    def test_archive_contains_exact_release_set(self):
        with zipfile.ZipFile(args.archive) as archive:
            self.assertIsNone(archive.testzip())
            names = [name for name in archive.namelist() if not name.endswith('/')]
            expected = {'htmxpress/' + str(path.relative_to(ROOT)).replace('\\', '/') for path in release_paths()}
            self.assertEqual(len(names), len(set(names)), 'Duplicate archive paths')
            self.assertEqual(set(names), expected)
            for name in names:
                path = PurePosixPath(name)
                self.assertFalse(path.is_absolute())
                self.assertNotIn('..', path.parts)
                self.assertFalse(any(part.startswith('.') for part in path.parts))
                self.assertEqual(archive.read(name), (ROOT / Path(*path.parts[1:])).read_bytes(), name)


if __name__ == '__main__':
    unittest.main(argv=['release_check.py'] + unittest_args)
