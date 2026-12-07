# Python port of genpages.ps1: builds /projects/<slug>/index.html for every project view in index.html,
# writes redirect stubs for renamed slugs (tools/redirects.json), and rewrites sitemap.xml.
# Run: python3 tools/genpages.py
import json, os, re, datetime, html as _h
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(root, 'index.html'), encoding='utf-8').read()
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
</body>
</html>'''
    os.makedirs(os.path.join(root, 'projects', slug), exist_ok=True)
    open(os.path.join(root, 'projects', slug, 'index.html'), 'w', encoding='utf-8', newline='\n').write(page)
    urls.append(url)
    print(slug, '|', strip(h1))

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
