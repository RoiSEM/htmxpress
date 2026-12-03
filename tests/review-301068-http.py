"""HTTP regression against the installed theme; all settings are request-scoped."""
from pathlib import Path
import json
import re
import subprocess
from urllib.request import urlopen

SITE = Path('/Users/georgeandrews/Projects/htmxpress-local')
MU = SITE / 'wp-content/mu-plugins/htmxpress-review-301068.php'
PHP = '/Applications/MAMP/bin/php/php8.2.0/bin/php'
WP = '/opt/homebrew/bin/wp'
BASE = 'http://localhost/htmxpress-local/'


def wp(code):
    return subprocess.check_output([PHP, WP, '--path=' + str(SITE), 'eval', code], text=True).strip()


def html(url):
    with urlopen(url, timeout=10) as response:
        assert response.status == 200, (url, response.status)
        return response.read().decode('utf-8')


def check(condition, label):
    assert condition, label
    print('PASS', label)


assert not MU.exists(), 'refusing to overwrite an existing MU fixture'
MU.write_text('''<?php
if (isset($_GET['htmxpress_review_header'])) {
    $case = $_GET['htmxpress_review_header'];
    add_filter('theme_mod_header_textcolor', function ($value) use ($case) {
        if ('hidden' === $case) return 'blank';
        return 'color' === $case ? 'bc2345' : $value;
    });
}
''')
try:
    urls = json.loads(wp('echo wp_json_encode(array(home_url("/"), get_permalink(get_posts(array("post_type"=>"post", "numberposts"=>1))[0] ?? 0), get_permalink(get_posts(array("post_type"=>"page", "numberposts"=>1))[0] ?? 0)));'))
    for url in urls:
        if not url:
            continue
        page = html(url)
        check(re.search(r'<meta[^>]+name=["\']description["\']', page, re.I) is None,
              'theme has no SEO description: ' + url)
    normal = html(BASE + '?htmxpress_review_header=normal')
    hidden = html(BASE + '?htmxpress_review_header=hidden')
    colored = html(BASE + '?htmxpress_review_header=color')
    check(bool(re.search(r'class="site-title"', normal)), 'title visible by default')
    check(bool(re.search(r'class="site-title screen-reader-text"', hidden)), 'hidden title remains accessible')
    check(bool(re.search(r'class="site-description screen-reader-text"', hidden)), 'hidden tagline remains accessible')
    check(bool(re.search(r'class="site-title screen-reader-text"><a href="[^"]+" rel="home"', hidden)),
          'hidden title retains the home link')
    check(colored.count('style="color: #bc2345;"') >= 2, 'saved header color applies to title link and tagline')
    check('style="color: #bc2345;"' not in normal, 'unsaved color does not override palette')
finally:
    MU.unlink()
