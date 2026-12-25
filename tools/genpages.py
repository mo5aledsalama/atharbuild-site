# Python port of genpages.ps1: builds /projects/<slug>/index.html for every project view in index.html,
# writes redirect stubs for renamed slugs (tools/redirects.json), and rewrites sitemap.xml.
# Run: python3 tools/genpages.py
import json, os, re, datetime, html as _h
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(root, 'index.html'), encoding='utf-8').read()
track = open(os.path.join(root, 'tools', 'track.html'), encoding='utf-8').read().strip()
_ti = src.find('<!-- athar:track'); _tj = src.find('<!-- /athar:track -->')
if _ti >= 0:
    src = src[:_ti] + track + src[_tj + len('<!-- /athar:track -->'):]
else:
    src = src.replace('</html>', track + '\n</html>', 1) if '</body>' not in src else src.replace('</body>', track + '\n</body>', 1)
open(os.path.join(root, 'index.html'), 'w', encoding='utf-8', newline='\n').write(src)
skip = {'office'}

def between(s, a, b):
    i = s.index(a); j = s.index(b, i); return s[i:j + len(b)]
def strip(s):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', s).replace('&amp;', '&').strip())
def attr(s):
    return s.replace('&', '&amp;').replace('"', '&quot;')
def rootify(s):
    s = re.sub(r'(src|srcset)="images/', r'\1="/images/', s)
    s = re.sub(r'href="#project-([a-z0-9-]+)"', r'href="/projects/\1/"', s)
    s = re.sub(r'href="#', 'href="/#', s)
    return s

css = between(src, '<style>', '</style>')
fonts = '\n'.join(m.group(0) for m in re.finditer(r'<link[^>]+fonts\.(googleapis|gstatic)[^>]*>', src))
header = rootify(between(src, '<header class="nav">', '</header>'))
mi = src.index('<div class="mobilemenu" id="mobileMenu" hidden>'); mj = src.index('\n</div>', mi)
menu = rootify(src[mi:mj + 7])
footer = rootify(between(src, '<footer>', '</footer>'))
wa = between(src, '<a class="wa-fab"', '</a>')
mo = src.index('/* Motion layer'); ms = src.rindex('<script>', 0, mo)
motion = src[ms:src.index('</script>', mo) + 9]
navjs = open(os.path.join(root, 'tools', 'genpages.ps1'), encoding='utf-8-sig').read()
navjs = navjs[navjs.index("$navjs = @'\n") + 12:navjs.index("\n'@")]

urls = []
for m in re.finditer(r'<!-- =+ PROJECT: [^\n]*-->\s*<section class="view" id="view-project-([a-z0-9-]+)" hidden>', src):
    slug = m.group(1)
    if slug in skip: continue
    start = src.index('<section class="view"', m.start())
    end = src.index('\n<!-- ====', start + 10)
    view = src[start:end].rstrip()
    view = view.replace(f' id="view-project-{slug}" hidden>', f' id="view-project-{slug}">')
    view = rootify(view)
    h1 = re.search(r'<h1><span class="ar">(.*?)</span>', view).group(1)
    lm = re.search(r'<p class="lead">\s*<span class="ar">(.*?)</span>', view, re.S)
    lead = strip(lm.group(1) if lm else '')
    if len(lead) > 155: lead = lead[:152].rstrip() + '…'
    img = re.search(r'src="(/images/[^"]+)"', view).group(1)
    title = f'{strip(h1)} | أثر المدماك — تصميم وتنفيذ في الرياض'
    url = f'https://atharbuild.com/projects/{slug}/'
    ld = json.dumps({'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': 'أثر المدماك', 'item': 'https://atharbuild.com/'},
        {'@type': 'ListItem', 'position': 2, 'name': strip(h1), 'item': url}]}, ensure_ascii=False, separators=(',', ':'))
    page = f'''<!doctype html>
<html lang="ar">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{attr(title)}</title>
<meta name="description" content="{attr(lead)}">
<link rel="canonical" href="{url}">
<link rel="icon" type="image/png" href="/images/site/603319a82a.png">
<meta name="theme-color" content="#182824">
<meta property="og:type" content="article">
<meta property="og:site_name" content="أثر المدماك — ATHAR AL-MUDMAK">
<meta property="og:title" content="{attr(title)}">
<meta property="og:description" content="{attr(lead)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="https://atharbuild.com{img}">
<meta property="og:locale" content="ar_SA">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{ld}</script>
{fonts}
{css}
</head>
<body>
<div class="page" dir="rtl" id="page">
{header}
{menu}
<main>
{view}
</main>
{footer}
{wa}
</div>
{navjs}
{motion}
{track}
</body>
</html>'''
    os.makedirs(os.path.join(root, 'projects', slug), exist_ok=True)
    open(os.path.join(root, 'projects', slug, 'index.html'), 'w', encoding='utf-8', newline='\n').write(page)
    urls.append(url)
    print(slug, '|', strip(h1))

# Landing page: /facades/ (body in tools/facades-body.html)
fb = rootify(open(os.path.join(root, 'tools', 'facades-body.html'), encoding='utf-8').read().strip())
f_url = 'https://atharbuild.com/facades/'
f_title = 'تنفيذ واجهات الفلل في الرياض | حجر، GRC، كلادينج — أثر المدماك'
f_desc = 'تنفيذ وترميم واجهات الفلل في الرياض بالحجر الطبيعي والـ GRC والكلادينج، من التصور ثلاثي الأبعاد والعيّنات إلى التركيب والتسليم بإشراف هندسي. اطلب معاينة.'
faq = [(strip(q), strip(a)) for q, a in re.findall(r'<summary><span class="ar">(.*?)</span>.*?</summary><p><span class="ar">(.*?)</span>', fb, re.S)]
f_ld = json.dumps([
  {'@context': 'https://schema.org', '@type': 'Service', 'serviceType': 'تنفيذ واجهات الفلل', 'name': 'تنفيذ واجهات الفلل في الرياض',
   'provider': {'@type': 'HomeAndConstructionBusiness', 'name': 'أثر المدماك', 'alternateName': 'ATHAR AL-MUDMAK', 'url': 'https://atharbuild.com/', 'telephone': '+966580714346'},
   'areaServed': {'@type': 'City', 'name': 'Riyadh'}, 'url': f_url},
  {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
   {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in faq]}
], ensure_ascii=False, separators=(',', ':'))
f_css = '<style>.faq details{border-top:1px solid rgba(0,0,0,.12); padding:16px 0}.faq summary{cursor:pointer; font-weight:600; font-size:17px}.faq details p{margin:10px 0 0; opacity:.85}.view section{padding-top:18px}</style>'
page = f'''<!doctype html>
<html lang="ar">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{attr(f_title)}</title>
<meta name="description" content="{attr(f_desc)}">
<link rel="canonical" href="{f_url}">
<link rel="icon" type="image/png" href="/images/site/603319a82a.png">
<meta name="theme-color" content="#182824">
<meta property="og:type" content="website">
<meta property="og:site_name" content="أثر المدماك — ATHAR AL-MUDMAK">
<meta property="og:title" content="{attr(f_title)}">
<meta property="og:description" content="{attr(f_desc)}">
<meta property="og:url" content="{f_url}">
<meta property="og:image" content="https://atharbuild.com/images/onsite/developer-villa-finished.jpg">
<meta property="og:locale" content="ar_SA">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{f_ld}</script>
{fonts}
{css}
{f_css}
</head>
<body>
<div class="page" dir="rtl" id="page">
{header}
{menu}
<main>
{fb}
</main>
{footer}
{wa}
</div>
{navjs}
{motion}
{track}
</body>
</html>'''
os.makedirs(os.path.join(root, 'facades'), exist_ok=True)
open(os.path.join(root, 'facades', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page)
urls.insert(0, f_url)
print('facades | landing page')

# Materials calculator: /calculator/ (tools/calculator-body.html, .css, -engine.js, -ui.js)
def tool(name): return open(os.path.join(root, 'tools', name), encoding='utf-8').read().strip()
cb = rootify(tool('calculator-body.html'))
c_url = 'https://atharbuild.com/calculator/'
c_title = 'حاسبة كميات مواد التشطيب للفلل والشقق | أثر المدماك'
c_desc = 'احسب كميات مواد تشطيب بيتك مجانًا: أسمنت وبلاط وجبس بورد ودهان وعزل وتأسيس، بالهالك وعدد العبوات، من مقاسات الغرف. بدون تسجيل.'
c_faq = [(strip(q), strip(a)) for q, a in re.findall(r'<summary><span class="ar">(.*?)</span>.*?</summary><p><span class="ar">(.*?)</span>', cb, re.S)]
c_ld = json.dumps([
  {'@context': 'https://schema.org', '@type': 'WebApplication', 'name': 'حاسبة كميات مواد التشطيب', 'applicationCategory': 'UtilitiesApplication', 'operatingSystem': 'Web', 'inLanguage': ['ar', 'en'], 'isAccessibleForFree': True, 'url': c_url,
   'provider': {'@type': 'HomeAndConstructionBusiness', 'name': 'أثر المدماك', 'alternateName': 'ATHAR AL-MUDMAK', 'url': 'https://atharbuild.com/'}},
  {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
   {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in c_faq]}
], ensure_ascii=False, separators=(',', ':'))
c_js = re.sub(r'(?m)^if \(typeof module.*$', '', tool('calculator-engine.js')) + '\n' + tool('calculator-ui.js')
page = f'''<!doctype html>
<html lang="ar">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{attr(c_title)}</title>
<meta name="description" content="{attr(c_desc)}">
<link rel="canonical" href="{c_url}">
<link rel="icon" type="image/png" href="/images/site/603319a82a.png">
<meta name="theme-color" content="#182824">
<meta property="og:type" content="website">
<meta property="og:site_name" content="أثر المدماك — ATHAR AL-MUDMAK">
<meta property="og:title" content="{attr(c_title)}">
<meta property="og:description" content="{attr(c_desc)}">
<meta property="og:url" content="{c_url}">
<meta property="og:image" content="https://atharbuild.com/images/onsite/developer-villa-finished.jpg">
<meta property="og:locale" content="ar_SA">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{c_ld}</script>
{fonts}
{css}
<style>.faq details{{border-top:1px solid rgba(0,0,0,.12); padding:16px 0}}.faq summary{{cursor:pointer; font-weight:600; font-size:17px}}.faq details p{{margin:10px 0 0; opacity:.85}}
{tool('calculator.css')}</style>
</head>
<body>
<div class="page" dir="rtl" id="page">
{header}
{menu}
<main>
{cb}
</main>
{footer}
{wa}
</div>
{navjs}
<script>
{c_js}
</script>
{motion}
{track}
</body>
</html>'''
os.makedirs(os.path.join(root, 'calculator'), exist_ok=True)
open(os.path.join(root, 'calculator', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page)
urls.insert(1, c_url)
print('calculator | landing page')

# Redirect stubs: old URL -> new URL (GitHub Pages has no server-side redirects)
rp = os.path.join(root, 'tools', 'redirects.json')
if os.path.exists(rp):
    for old, new in json.load(open(rp, encoding='utf-8')).items():
        to = f'/projects/{new}/'
        stub = f'''<!doctype html>
<html lang="ar"><head><meta charset="utf-8">
<title>أثر المدماك</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="https://atharbuild.com{to}">
<meta http-equiv="refresh" content="0; url={to}">
<script>location.replace("{to}" + location.hash);</script>
</head><body><a href="{to}">{to}</a></body></html>
'''
        os.makedirs(os.path.join(root, 'projects', old), exist_ok=True)
        open(os.path.join(root, 'projects', old, 'index.html'), 'w', encoding='utf-8', newline='\n').write(stub)

today = datetime.date.today().isoformat()
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
sm += f'  <url><loc>https://atharbuild.com/</loc><lastmod>{today}</lastmod><priority>1.0</priority></url>\n'
for u in urls: sm += f'  <url><loc>{u}</loc><lastmod>{today}</lastmod><priority>0.8</priority></url>\n'
sm += '</urlset>\n'
open(os.path.join(root, 'sitemap.xml'), 'w', encoding='utf-8', newline='\n').write(sm)
print('pages:', len(urls))
