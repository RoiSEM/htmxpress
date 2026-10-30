"""HTTP regression checks for an isolated, seeded HTMXPress WordPress site.

Usage: python3 tests/http-smoke.py --base-url http://127.0.0.1:8086 --fixtures /path/to/fixtures.json
Fixture JSON keys: page, post_1, private, protected, category (WordPress IDs).
"""
import argparse
import json
import urllib.error
import urllib.request
from html.parser import HTMLParser


class Document(HTMLParser):
    def __init__(self, markup):
        super().__init__()
        self.tags = []
        self.feed(markup)

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base-url', required=True)
parser.add_argument('--fixtures', required=True)
args = parser.parse_args()
with open(args.fixtures) as stream:
    fixtures = json.load(stream)
base = args.base_url.rstrip('/')
failures = []
checks = []


def check(label, passed):
    checks.append((label, bool(passed)))
    print(('PASS ' if passed else 'FAIL ') + label)
    if not passed:
        failures.append(label)


def get(path):
    try:
        response = urllib.request.urlopen(base + path, timeout=15)
    except urllib.error.HTTPError as error:
        response = error
    return response.status, response.read().decode('utf-8')


routes = {
    'home': ('/', 200, 'Protected fixture'),
    'post': ('/?p=' + str(fixtures['post_1']), 200, 'A sample approved comment.'),
    'page': ('/?page_id=' + str(fixtures['page']), 200, 'A dedicated page'),
    'archive': ('/?cat=' + str(fixtures['category']), 200, 'Field Notes'),
    'pagination': ('/?paged=2', 200, 'Field Note'),
    'search': ('/?s=Field+Note', 200, 'Search Results'),
    'empty search': ('/?s=zz_no_match_78213', 200, 'Nothing Found'),
    '404': ('/?p=99999999', 404, 'found'),
}
for name, (path, expected_status, expected_text) in routes.items():
    status, markup = get(path)
    check(name + ' status', status == expected_status)
    check(name + ' content', expected_text.lower() in markup.lower())
    document = Document(markup)
    main = [attrs for tag, attrs in document.tags if tag == 'main']
    check(name + ' one focusable main', len(main) == 1 and main[0].get('tabindex') == '-1')
    check(name + ' stylesheet', 'htmxpress/style.css' in markup)
    check(name + ' no PHP diagnostics', not any(term in markup for term in ('Fatal error:', 'Warning:', 'Deprecated:')))
    check(name + ' no HTMX, jQuery, or CSS framework', not any(term in markup for term in ('htmx.min.js', 'jquery.min.js', 'bootstrap.min', 'tailwind')))
    check(name + ' no private content', 'PRIVATE_FIXTURE_SENTINEL' not in markup)

status, markup = get('/?p=' + str(fixtures['protected']))
check('protected post has password form', status == 200 and 'post_password' in markup)
check('protected post hides content', 'PROTECTED_FIXTURE_SENTINEL' not in markup)
check('protected post hides comment form', 'id="commentform"' not in markup)
status, markup = get('/?p=' + str(fixtures['private']))
check('private post inaccessible', status == 404 and 'PRIVATE_FIXTURE_SENTINEL' not in markup)
status, markup = get('/wp-content/themes/htmxpress/tests/theme_test.php')
check('developer PHP harness inaccessible over HTTP', status in (403, 404) and 'Tests Passed:' not in markup)
status, markup = get('/?s=%22%3E%3Cscript%3Ealert%281%29%3C%2Fscript%3E')
check('search input escaped', '<script>alert(1)</script>' not in markup)
print(json.dumps({'passed': len(checks) - len(failures), 'failed': len(failures), 'failures': failures}))
raise SystemExit(bool(failures))
