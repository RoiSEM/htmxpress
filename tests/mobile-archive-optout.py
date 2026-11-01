"""Reversible local-site HTTP acceptance for the owner archive switch."""
import json, subprocess
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import urlopen
WP = ['/Applications/MAMP/bin/php/php8.2.0/bin/php', '/opt/homebrew/bin/wp', '--path=/Users/georgeandrews/Projects/htmxpress-local', 'eval']
def wp(code):
    return subprocess.run(WP + [code], capture_output=True, text=True, check=True).stdout
class Page(HTMLParser):
    def __init__(self):
        super().__init__(); self.classes = []; self.mobile_css = False; self.actions = 0
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'body': self.classes = attrs.get('class', '').split()
        if tag == 'link' and attrs.get('id') == 'htmxpress-mobile-archive-css': self.mobile_css = True
        if 'archive-card__actions' in attrs.get('class', '').split(): self.actions += 1
checks = []
def check(name, value):
    checks.append({'name': name, 'passed': bool(value)}); assert value, name
before = wp('echo wp_json_encode(get_theme_mods());')
try:
    wp('set_theme_mod("htmxpress_mobile_archive",false);')
    p = Page(); p.feed(urlopen('http://localhost/htmxpress-local/blog/').read().decode())
    check('disabled: no body modifier', 'htmxpress-swipe-archive' not in p.classes)
    check('disabled: no extra stylesheet', not p.mobile_css)
    check('disabled: no additional action markup', p.actions == 0)
finally:
    mods = json.loads(before)
    if 'htmxpress_mobile_archive' in mods:
        wp('set_theme_mod("htmxpress_mobile_archive",' + ('true' if mods['htmxpress_mobile_archive'] else 'false') + ');')
    else:
        wp('remove_theme_mod("htmxpress_mobile_archive");')
check('all owner settings restored exactly', before == wp('echo wp_json_encode(get_theme_mods());'))
p = Page(); p.feed(urlopen('http://localhost/htmxpress-local/blog/').read().decode())
check('local trial enabled after restoration', 'htmxpress-swipe-archive' in p.classes and p.mobile_css and p.actions > 0)
Path('/Users/georgeandrews/Documents/HTMXPress/mobile-archive-test/optout-results.json').write_text(json.dumps(checks, indent=2))
print(str(len(checks)) + ' archive opt-out/restoration assertions passed.')
