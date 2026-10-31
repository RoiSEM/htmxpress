"""Actual WordPress HTTP acceptance with request-scoped test data, no database writes."""
import json
from pathlib import Path
from urllib.request import urlopen
from html.parser import HTMLParser
from urllib.parse import urlencode
ROOT=Path('/Users/georgeandrews/Projects/htmxpress-local')
OUT=Path('/Users/georgeandrews/Documents/HTMXPress/meta-description-evidence')
MU=ROOT/'wp-content/mu-plugins/htmxpress-meta-description-test.php'
class Head(HTMLParser):
    def __init__(self): super().__init__(); self.descriptions=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='meta' and a.get('name')=='description': self.descriptions.append(a.get('content'))
fixture='''<?php
if (isset($_GET['htmxpress_meta_test'])) {
 $case = $_GET['htmxpress_meta_test'];
 foreach(array('yoast'=>'WPSEO_VERSION','rankmath'=>'RANK_MATH_VERSION','aioseo'=>'AIOSEO_VERSION','seopress'=>'SEOPRESS_VERSION') as $name=>$constant){if($case===$name && !defined($constant)){define($constant,'test-presence-only');}}
 if($case==='off'){add_filter('htmxpress_meta_description_enabled','__return_false');}
 if($case==='override'){add_filter('htmxpress_meta_description',function(){return 'Child override.';});}
 add_action('wp',function()use($case){
  if(!is_singular())return;
  $p=get_queried_object();$p->post_excerpt='';$p->post_content='<p>Public fallback text.</p>';
  if($case==='excerpt'){$p->post_excerpt='A hand-written excerpt.';}
  if($case==='protected'){$p->post_password='test-password';}
  if($case==='private'){$p->post_status='private';}
  if($case==='empty'){$p->post_content='';}
  if($case==='escape'){$p->post_excerpt='A "quoted" description & more <script>bad()</script> <b>text</b>.';}
  if($case==='blocks'){$p->post_content='<!-- wp:group --><div><!-- wp:paragraph --><p>Nested public text.</p><!-- /wp:paragraph --><!-- wp:block {"ref":123} /--></div><!-- /wp:group -->';}
 },1);
}
'''
results=[]
def read(url):
    body=urlopen(url,timeout=30).read().decode(); h=Head();h.feed(body);return h.descriptions,body
def check(name,passed,detail=None):
    results.append(dict(name=name,passed=bool(passed),detail=detail));assert passed,(name,detail)
assert not MU.exists(),'Do not replace an existing fixture'
OUT.mkdir(parents=True,exist_ok=True);MU.parent.mkdir(parents=True,exist_ok=True)
try:
    normal,html=read('http://localhost/htmxpress-local/')
    check('actual homepage emits one nonempty description',len(normal)==1 and bool(normal[0]),normal)
    (OUT/'homepage-description.json').write_text(json.dumps(normal,indent=2))
    MU.write_text(fixture)
    cases={'excerpt':['A hand-written excerpt.'],'content':['Public fallback text.'],'blocks':['Nested public text.'],'protected':[],'private':[],'empty':[],'off':[],'override':['Child override.'],'yoast':[],'rankmath':[],'aioseo':[],'seopress':[],'escape':['A "quoted" description & more text.']}
    for case,expected in cases.items():
        meta,html=read('http://localhost/htmxpress-local/?'+urlencode({'htmxpress_meta_test':case}))
        check(case+' HTTP fixture',meta==expected,meta)
        if case=='escape':check('attribute injection not present','<meta name="description" content="A &quot;quoted&quot; description &amp; more text."' in html)
    for url in ['?s=hello','?p=999999999','?feed=rss2']:
        try: meta,_=read('http://localhost/htmxpress-local/'+url)
        except Exception as e:
            if getattr(e,'code',None)==404:
                h=Head();h.feed(e.read().decode());meta=h.descriptions
            else:raise
        check(url+' no singular description',meta==[],meta)
finally:
    if MU.exists():MU.unlink()
    (OUT/'http-results.json').write_text(json.dumps({'passed':sum(r['passed'] for r in results),'results':results},indent=2))
print(f'{len(results)} HTTP assertions passed; SEO suite presence tests are simulations, not actual plugin interoperability.')
