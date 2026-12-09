"""Blog v5: builds all 28 guides (24 new from scripts/blog_articles.py + the 4 original guides from deploy/_before_blog)
with a designed cover each (scripts/blog_art.py + public/art.css), and rebuilds the blog home (/resources).
Run:  python scripts/blog-v5.py"""
import html, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from blog_articles import A as NEW
from blog_industries import arts as _ind_arts
from blog_teams import arts as _team_arts
from blog_solutions import section as sol_section
from blog_art import cover as _svg_cover
def cover(slug, cat, spec, cls=''):
    hero = 'cv-hero' in cls
    load = 'fetchpriority="high"' if hero else 'loading="lazy"'
    sizes = '(max-width:1000px) 100vw, 760px' if hero else '(max-width:700px) 100vw, 520px'
    return (f'<div class="bpc {cls}"><img src="/img/blog/{slug}{"" if hero else "-sm"}.webp?v=8" srcset="/img/blog/{slug}-sm.webp?v=8 800w, /img/blog/{slug}.webp?v=8 1600w" '
            f'sizes="{sizes}" alt="" width="1600" height="1000" {load}></div>')

ROOT = os.path.dirname(HERE); PUB = os.path.join(ROOT, 'public'); BK = os.path.join(ROOT, 'deploy', '_before_blog')
SITE = 'https://www.yantra24x7.com'
CAT = {'oee': 'OEE & downtime', 'cnc': 'Machines', 'trace': 'Traceability & audits', 'roto': 'Rotomolding', 'health': 'Maintenance & energy', 'data': 'Data & connectivity', 'buy': 'Buying guide', 'ind': 'Industries', 'team': 'Teams'}
AR = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
PLAIN = [('A plain-English guide', 'A guide'), ('A plain-language guide', 'A guide'), ('A Plain-Language Guide', 'A Guide'), ('A Plain-English Guide', 'A Guide'),
         ('explained in plain English', 'explained simply'), ('in plain English', 'simply'), ('in plain words', 'simply'), ('Plain-English guides', 'Guides'), ('plain-English', 'simple'), ('plain-language', 'simple')]
def deplain(s):
    for a, b in PLAIN: s = s.replace(a, b)
    return s
strip = lambda t: re.sub(r'<[^>]+>', '', t)
slugify = lambda t: re.sub(r'[^a-z0-9]+', '-', strip(t).lower()).strip('-')[:60]

# ---------------------------------------------------------------- the 4 original guides
OLD = {'what-is-industrial-iot': ('data', ('network', {})), 'what-is-oee': ('oee', ('dash', {})),
       'why-cnc-machines-sit-idle': ('cnc', ('photo', {'img': 'cnc', 'cards': [('Idle now', '38 min', 'mid'), ('Top reason', 'No material', 'or')], 'tag': 'Day shift'})),
       'rotomolding-cycle-control': ('roto', ('curve', {'img': 'rotomolding'}))}
ARTS = []
for a in NEW:
    a = dict(a); a['date'] = '2026-11-30'; a['new'] = True; ARTS.append(a)
for a in _team_arts() + _ind_arts():
    a = dict(a); a['date'] = '2026-12-01'; a['new'] = True; ARTS.append(a)
for slug, (cat, cv) in OLD.items():
    o = open(os.path.join(BK, 'resources', slug + '.html'), encoding='utf8').read()
    mid = deplain(o[o.index('<section class="rs-hero"'):o.index('<section class="cbn"')])
    head = deplain(o[:o.index('</head>')])
    prose = re.search(r'<div class="wrap rs-w rs-prose">(.*?)</div></article>', mid, re.S).group(1)
    prose = re.sub(r'href="/contact">book a (?:pilot|Pilot PoV)</a>', 'href="/pilot-pov">book a Pilot PoV</a>', prose)
    faqm = re.findall(r'<details[^>]*><summary>(.*?)</summary><p>(.*?)</p></details>', mid, re.S)
    ARTS.append({'slug': slug, 'cat': cat, 'cover': cv, 'date': '2026-11-05', 'new': False,
                 'title': re.search(r'<h1[^>]*>(.*?)</h1>', mid, re.S).group(1).strip(),
                 'tag': strip(re.search(r'<title>(.*?)</title>', head).group(1)).replace(' | Yantra24x7', ''),
                 'desc': re.search(r'<meta name="description" content="([^"]*)"', head).group(1),
                 'short': re.search(r'<p class="rs-lead"[^>]*>(.*?)</p>', mid, re.S).group(1), 'html': prose, 'faqs': faqm,
                 'cta': 'Want to see this on your own machine?', 'links': '/pilot-pov'})

# ---------------------------------------------------------------- body
def blocks(bl):
    out = []
    for b in bl:
        t = b[0]
        if t == 'h2': out.append(f'<h2>{b[1]}</h2>')
        elif t == 'p': out.append(f'<p>{b[1]}</p>')
        elif t == 'ul': out.append('<ul>' + ''.join(f'<li>{x}</li>' for x in b[1]) + '</ul>')
        elif t == 'ol': out.append('<ol>' + ''.join(f'<li>{x}</li>' for x in b[1]) + '</ol>')
        elif t == 'eq': out.append(f'<div class="rs-eq">{b[1]}</div>')
        elif t == 'note': out.append(f'<p class="ba-note">{b[1]}</p>')
        elif t == 'chips': out.append('<ul class="ba-chiplist">' + ''.join(f'<li>{x}</li>' for x in b[1]) + '</ul>')
        elif t == 'table':
            out.append('<div class="pg-tw"><table class="pg-t rs-t"><thead><tr>' + ''.join(f'<th scope="col">{h}</th>' for h in b[1]) + '</tr></thead><tbody>'
                       + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in b[2]) + '</tbody></table></div>')
    return ''.join(out)
for a in ARTS:
    if 'html' not in a: a['html'] = blocks(a['body'])
    toc = []
    def h2(m):
        t = m.group(1); i = slugify(t); toc.append((i, strip(t))); return f'<h2 id="{i}">{t}</h2>'
    a['html'] = re.sub(r'<h2(?: id="[^"]*")?>(.*?)</h2>', h2, a['html'])
    a['html'] = re.sub(r'<p>((?:<a href="[^"]+">[^<]+ →</a>(?: · )?)+)</p>', lambda m: '<p class="ax-links">' + m.group(1).replace(' · ', '') + '</p>', a['html'])
    a['toc'] = toc
    words = len(strip(a['html'] + a['short']).split()) + sum(len(strip(q + x).split()) for q, x in a['faqs'])
    a['read'] = f'{max(4, round(words / 190))} min read'
    a['qs'] = [(i, t) for i, t in toc if t.endswith('?')]

# ---------------------------------------------------------------- shell
shell = open(os.path.join(PUB, 'resources', 'what-is-oee.html'), encoding='utf8').read()
HEAD = shell[:shell.index('</head>')]
TOP = shell[shell.index('</head>'):shell.index('<main')]
TAIL = shell[shell.index('<section class="cbn"'):]
if 'art.css' not in HEAD: HEAD = re.sub(r'(<link rel="stylesheet" href="/blog\.css\?v=\d+">)', r'\1<link rel="stylesheet" href="/art.css?v=1"><link rel="stylesheet" href="/blog5.css?v=2">', HEAD)
HEAD = re.sub(r'blog\.css\?v=\d+', 'blog.css?v=4', HEAD)
TAIL = re.sub(r'pages\.js\?v=\d+', 'pages.js?v=3', TAIL)
HEAD = re.sub(r'blog5\.css\?v=\d+', 'blog5.css?v=10', HEAD)
if 'blogz.css' not in HEAD: HEAD += '<link rel="stylesheet" href="/blogz.css?v=7">' + chr(10)
if 'blogpro.css' not in HEAD: HEAD += '<link rel="stylesheet" href="/blogpro.css?v=1">' + chr(10)   # editorial layout layer, loaded last
HEAD = HEAD + '<link rel="stylesheet" href="/blogart.css?v=2">' + chr(10) if 'blogart.css' not in HEAD else HEAD   # clean article layout, loaded very last
HEAD = re.sub(r'blogart\.css\?v=\d+', 'blogart.css?v=25', HEAD)   # bump when blogart.css changes
HEAD = re.sub(r'(?<!blog)art\.css\?v=\d+', 'art.css?v=3', HEAD)
if 'scrollnav.js' not in TAIL: TAIL = TAIL.replace('</body>', '<link rel="stylesheet" href="/scrollnav.css?v=3"><script src="/scrollnav.js?v=3" defer></script>' + chr(10) + '</body>')
if 'imtexpop.js' not in TAIL: TAIL = TAIL.replace('</body>', '<script src="/imtexpop.js?v=10" defer></script>' + chr(10) + '</body>')
if 'blog5.js' not in TAIL: TAIL = TAIL.replace('</body>', '<script src="/blog5.js?v=4" defer></script>' + chr(10) + '</body>')

def head_for(title, desc, url, ld):
    h = re.sub(r'<title>.*?</title>', f'<title>{html.escape(title)}</title>', HEAD)
    h = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{html.escape(desc)}">', h)
    h = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{url}">', h)
    h = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{html.escape(title)}">', h)
    h = re.sub(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{html.escape(desc)}">', h)
    h = re.sub(r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{url}">', h)
    h = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m: '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>', h, count=1, flags=re.S)
    return h

I_LINK = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>'
I_IN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3zM9 9h3.8v1.7h.1c.5-1 1.8-2 3.7-2 4 0 4.7 2.6 4.7 6V21h-4v-5.6c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9V21H9z"/></svg>'
I_WA = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.1-1.2-.2-.2-.5-.3Z"/></svg>'
AV = '<span class="ba-av" aria-hidden="true"><img src="/favicon-512.png" alt="" width="512" height="512"></span>'

def card(a, desc=True, cls='ag-card'):
    return (f'<a class="{cls}" data-t="{a["cat"]}" data-q="{html.escape(strip(a["title"] + " " + a["desc"] + " " + CAT[a["cat"]]).lower())}" href="/resources/{a["slug"]}">'
            f'<span class="ag-art">{cover(a["slug"], a["cat"], a["cover"])}<span class="ag-go" aria-hidden="true">{AR}</span></span><span class="bx-body"><span class="ag-meta"><em>{CAT[a["cat"]]}</em><small>{a["read"]}</small></span>'
            f'<b>{a["title"]}</b>' + (f'<span class="bx-desc">{a["desc"]}</span>' if desc else '') + f'<span class="bx-go">Read the guide {AR}</span></span></a>')

def related(a):
    same = [x for x in ARTS if x['cat'] == a['cat'] and x is not a]; rest = [x for x in ARTS if x['cat'] != a['cat']]
    return (same + rest)[:3]

def build(a):
    url = f'{SITE}/resources/{a["slug"]}'; t = strip(a['title'])
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE + '/'}, {'@type': 'ListItem', 'position': 2, 'name': 'Resources', 'item': SITE + '/resources'}, {'@type': 'ListItem', 'position': 3, 'name': t, 'item': url}]},
        {'@type': 'Article', 'headline': t, 'description': a['desc'], 'datePublished': a['date'], 'dateModified': '2026-11-30', 'image': SITE + '/img/gateway.png', 'mainEntityOfPage': url,
         'author': {'@type': 'Organization', 'name': 'Yantra24x7 team', 'url': SITE + '/about'}, 'publisher': {'@type': 'Organization', 'name': 'Yantra24x7', 'logo': {'@type': 'ImageObject', 'url': SITE + '/img/logo.png'}}}]}
    if a['faqs']: ld['@graph'].append({'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': strip(q), 'acceptedAnswer': {'@type': 'Answer', 'text': strip(x)}} for q, x in a['faqs']]})
    title_tag = a['tag'] if 'Yantra24x7' in a['tag'] or len(a['tag']) > 52 else a['tag'] + ' | Yantra24x7'
    share = (f'<div class="ba-share" aria-label="Share this guide"><span>Share</span><button type="button" class="ba-sh" data-copy="{url}" aria-label="Copy link">{I_LINK}<em>Link copied</em></button>'
             f'<a class="ba-sh" href="https://www.linkedin.com/sharing/share-offsite/?url={url}" target="_blank" rel="noopener" aria-label="Share on LinkedIn">{I_IN}</a>'
             f'<a class="ba-sh" href="https://wa.me/?text={html.escape(t)}%20{url}" target="_blank" rel="noopener" aria-label="Share on WhatsApp">{I_WA}</a></div>')
    date_txt = 'Published 30 Nov 2026' if a['new'] else 'Updated 30 Nov 2026'
    nq = len(a['faqs']) + len(a['qs'])
    CHV = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>'
    ic = lambda d: f'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg>'
    I_TAG, I_CLK, I_Q = ic('<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.5"/>'), ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'), ic('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/>')
    # ---- title banner
    hero = (f'<section class="ax-banner" data-scope><div class="wrap"><h1 class="ax-h1" data-reveal>{a["title"]}</h1>'
            f'<nav class="pv-crumb ax-crumb" aria-label="Breadcrumb" data-reveal style="--rd:.06s"><a href="/">Home</a><span>/</span><a href="/resources">Blog</a><span>/</span><span aria-current="page">{CAT[a["cat"]]}</span></nav></div></section>')
    short = f'<aside class="ba-short ax-short"><span class="ax-qm" aria-hidden="true">“</span><span class="ax-short-k">{"Short answer" if a["new"] else "In short"}</span><p>{a["short"]}</p><span class="ax-short-by">{AV}<b>Yantra24x7 team</b><small>Industrial IoT engineers</small></span></aside>'
    toc = a['toc'] + ([('faq', 'Questions people ask')] if a['faqs'] else [])
    us = ' Or call our US team on <a href="tel:+13134869697">+1 313 486 9697</a>.' if a.get('us') else ''
    pilot = a.get('pilot') or ('Book a Pilot PoV: a 30-minute call, an on-site check of one machine or line, then a short report.' if a.get('line') else 'Book a Pilot PoV: a 30-minute call, an on-site check of one machine, then a short report.')
    faqin = ''
    if a['faqs']:
        items = ''.join(f'<details{" open" if k == 0 else ""}><summary>{q}<i aria-hidden="true"></i></summary><p>{x}</p></details>' for k, (q, x) in enumerate(a['faqs']))
        faqin = f'<section class="ax-faq" id="faq" aria-labelledby="faq-t"><h2 id="faq-t" class="ax-faq-h">Questions people ask</h2><div class="ax-faq-l">{items}</div></section>'
    # ---- topics (tags) + share row, call to action
    TAGS = {'oee': ['OEE', 'Downtime'], 'cnc': ['CNC machines', 'Machine monitoring'], 'trace': ['Traceability', 'Audits'], 'roto': ['Rotomolding', 'PIAT'],
            'health': ['Maintenance', 'Energy'], 'data': ['Connectivity', 'Edge AI'], 'buy': ['Buying guide', 'Cost'], 'ind': ['Industries', 'Traceability'], 'team': ['Teams', 'Shop floor']}
    tags = ''.join(f'<a class="ax-chip" href="/resources?q={html.escape(x.lower())}#guides">{x}</a>' for x in TAGS.get(a['cat'], [CAT[a['cat']]]))
    tagrow = f'<div class="ax-tagrow"><div class="ax-tr-l"><b>Topics:</b>{tags}</div><div class="ax-tr-r"><b>Share:</b>{share}</div></div>'
    end = (f'<div class="ax-cta"><div class="ax-cta-t"><span class="ax-cta-k">Pilot PoV</span><h2>{a["cta"]}</h2><p>{pilot}{us}</p></div>'
           f'<div class="ax-cta-b"><a class="btn btn-primary" href="/pilot-pov">Book a Pilot PoV {AR}</a><a class="ax-link" href="/roi-calculator">Try the ROI calculator →</a></div></div>')
    meta = (f'<div class="ax-metarow"><span class="ax-mr-a">{AV}<b>Yantra24x7 team</b></span><span>{I_TAG}{CAT[a["cat"]]}</span><span>{I_CLK}{a["read"]}</span>'
            + (f'<a href="#faq">{I_Q}{len(a["faqs"])} questions</a>' if a['faqs'] else '') + '</div>')
    main = (f'<article class="bl-art ba-art-body rs-prose ax-art ax-card"><figure class="ax-cover">{cover(a["slug"], a["cat"], a["cover"], "cv-hero")}</figure>{meta}'
            f'<p class="ax-lead">{html.escape(a["desc"])}</p>{short}{a["html"]}{faqin}{tagrow}</article>')
    # ---- sidebar widgets
    def w(title, inner, cls=''): return f'<div class="ax-wg {cls}"><h3 class="ax-wh">{title}</h3>{inner}</div>'
    srch = ('<form class="ax-srch" action="/resources" method="get" role="search"><label class="sr-only" for="axq">Search the guides</label>'
            '<input id="axq" name="q" type="search" placeholder="Search guides…" autocomplete="off"><button type="submit" aria-label="Search">'
            + ic('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>') + '</button></form>')
    def caturl(c): return '/resources#teams' if c == 'team' else '/resources#industries' if c == 'ind' else f'/resources?topic={c}#guides'
    cnt = {c: sum(1 for x in ARTS if x['cat'] == c) for c in CAT}
    cats = '<ul class="ax-cats">' + ''.join(f'<li><a class="{"on" if c == a["cat"] else ""}" href="{caturl(c)}"><span>{n}</span><em>{cnt[c]}</em>{CHV}</a></li>' for c, n in CAT.items() if cnt[c]) + '</ul>'
    recent = '<ul class="ax-recent">' + ''.join(f'<li><a href="/resources/{x["slug"]}"><span class="ax-rt">{cover(x["slug"], x["cat"], x["cover"])}</span><span><b>{x["title"]}</b><small>{CAT[x["cat"]]} · {x["read"]}</small></span></a></li>'
                                                 for x in (related(a) + [y for y in ARTS if y is not a and y not in related(a) and y['cat'] == a['cat']])[:4]) + '</ul>'
    author = (f'<div class="ax-auth">{AV}<b>Yantra24x7 team</b><small>Industrial IoT engineers</small><p>We connect CNC, molding, rotomolding and older machines on real shop floors in Coimbatore, India and Michigan, US.</p>'
              f'<a class="ax-link" href="/about">About Yantra24x7 →</a></div>')
    POP = ['OEE', 'Downtime', 'Traceability', 'Old machines', 'Rotomolding', 'Predictive maintenance', 'Energy', 'IATF 16949', 'FANUC', 'Edge AI']
    pop = '<div class="ax-chips">' + ''.join(f'<a class="ax-chip" href="/resources?q={html.escape(x.lower())}#guides">{x}</a>' for x in POP) + '</div>'
    toc_w = ('<div class="ax-wg ba-side ax-tocw"><nav class="bl-toc" aria-label="On this page"><b>In this guide <span class="ba-ring" aria-hidden="true"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15"/><circle class="p" cx="18" cy="18" r="15" pathLength="100"/></svg></span></b><ol>'
             + ''.join(f'<li><a href="#{i}">{x}</a></li>' for i, x in toc) + '</ol></nav></div>')
    side = (f'<aside class="ax-sb" aria-label="More from the blog">{w("Search", srch, "wg-search")}{w("Blog category", cats, "wg-cat")}{w("Recent guides", recent, "wg-recent")}{w("Our author", author, "wg-author")}{w("Popular tags", pop, "wg-tags")}'
            f'<div class="ax-sticky">{toc_w}</div></aside>')
    prog = ('<div class="ax-prog" aria-hidden="true"><i></i></div><script>(function(){var b=document.querySelector(".ax-prog i"),a=document.querySelector(".ax-art");if(!b||!a)return;'
            'function f(){var r=a.getBoundingClientRect(),h=Math.max(1,r.height-innerHeight*.5);b.style.transform="scaleX("+Math.min(1,Math.max(0,-r.top/h))+")"}addEventListener("scroll",f,{passive:true});f()})()</script>')
    body = f'<section class="ax-body" data-scope><div class="wrap ax-lay">{main}{side}</div></section>'
    more = bar = faq = ''
    page = head_for(title_tag, a['desc'], url, ld) + TOP + '<main class="pv ax">\n' + prog + hero + body + '\n' + TAIL
    open(os.path.join(PUB, 'resources', a['slug'] + '.html'), 'w', encoding='utf8').write(page)

for a in ARTS: build(a)

# ---------------------------------------------------------------- blog home
ORDER = ['how-to-calculate-oee', 'what-is-industrial-iot', 'what-is-machine-downtime', 'monitor-old-cnc-machine']
BY = {a['slug']: a for a in ARTS}
allq = [(a['slug'], i, t) for a in ARTS for i, t in a['qs']]
feat = [BY[s] for s in ORDER]
stack = ''.join(f'<a class="hs-card hs{k}" href="/resources/{a["slug"]}" tabindex="-1" aria-hidden="true"><span class="hs-img">{cover(a["slug"], a["cat"], a["cover"])}</span><span class="hs-t"><em>{CAT[a["cat"]]}</em><b>{a["title"]}</b></span></a>'
                for k, a in enumerate(reversed(feat)))
LIB = [a for a in ARTS if a['cat'] not in ('team', 'ind')]
counts = {c: sum(1 for a in LIB if a['cat'] == c) for c in CAT}
tabs = f'<button type="button" class="bx-f on" data-f="all">All <i>{len(LIB)}</i></button>' + ''.join(f'<button type="button" class="bx-f" data-f="{c}">{n} <i>{counts[c]}</i></button>' for c, n in CAT.items() if counts[c])
hero = (f'<section class="pv-hero bh-hero" data-scope><div class="pv-grid" aria-hidden="true"></div><span class="bh-blob b1" aria-hidden="true"></span><span class="bh-blob b2" aria-hidden="true"></span>'
        '<div class="wrap bh-hw"><div class="bh-txt"><nav class="pv-crumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><span aria-current="page">Blog</span></nav>'
        '<span class="pv-eye" data-reveal><i></i>Guides for the shop floor</span>'
        '<h1 data-reveal style="--rd:.05s"><span class="h1-slogan">Yantra24x7 <span class="bh-blog">Blog<svg viewBox="0 0 200 14" aria-hidden="true" preserveAspectRatio="none"><path d="M2 9C40 2 80 2 110 6s60 6 88-2"/></svg></span></span> <span class="h1-keyword">Industrial IoT and OEE guides for factory owners and plant managers.</span></h1>'
        '<p class="pv-lead" data-reveal style="--rd:.1s">Factory know-how for the people who run the floor: short guides with worked examples and no jargon.</p>'
        '<label class="bh-search" data-reveal style="--rd:.14s"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span class="sr-only">Search the guides</span><input type="search" id="bhq" placeholder="Search: OEE, downtime, traceability, PIAT…" autocomplete="off"><kbd>/</kbd></label>'
        f'<ul class="bh-facts" data-reveal style="--rd:.18s"><li><b>{len(ARTS)}</b> guides</li><li><b>{len(allq)}</b> questions answered</li><li><b>{len(counts)}</b> topics</li></ul>'
        f'</div></div></section>')
tick = ''.join(f'<a href="/resources/{s}#{i}"><i aria-hidden="true">?</i>{t}</a>' for s, i, t in allq)
ticker = f'<section class="bh-tick" aria-label="Questions these guides answer"><div class="bh-tick-k">Questions answered</div><div class="bh-tick-m"><div class="bh-tick-in">{tick}<span aria-hidden="true" class="bh-dup">{tick}</span></div></div></section>'
f0 = feat[0]
bento = ('<section class="bx-sec bn5" id="start" data-scope><div class="wrap"><div class="bn-top"><div><span class="ba-topic">Start here</span><h2>The four guides to read first</h2></div></div><div class="bn5-grid">'
         f'<a class="bn5-l" href="/resources/{f0["slug"]}"><span class="ag-art">{cover(f0["slug"], f0["cat"], f0["cover"])}</span><span class="bx-body"><span class="bx-meta"><em>★ Start here · {CAT[f0["cat"]]}</em><small>{f0["read"]}</small></span><b>{f0["title"]}</b><span class="bx-desc">{f0["desc"]}</span><span class="btn btn-primary">Read the guide {AR}</span></span></a>'
         + ''.join(card(a, False, 'ag-card bn5-s') for a in feat[1:]) +
         '<a class="bn5-tool" href="/roi-calculator"><span class="bn-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="3"/><path d="M8 6h8M8 11h2M14 11h2M8 15h2M14 15h2M8 19h8"/></svg></span>'
         f'<span class="bx-body"><span class="bx-meta"><em>Tool</em></span><b>What is your hidden capacity worth?</b><span class="bx-desc">Put in your machines and shifts. See the hours and money in seconds.</span><span class="bx-go">Try the ROI calculator {AR}</span></span></a>'
         '</div></div></section>')
tool = ('<a class="ag-card ag-tool" data-t="tool" data-q="roi calculator hidden capacity" href="/roi-calculator"><span class="ag-tool-in"><span class="bn-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="3"/><path d="M8 6h8M8 11h2M14 11h2M8 15h2M14 15h2M8 19h8"/></svg></span>'
        f'<span class="ag-meta"><em>Free tool</em></span><b>What is your hidden capacity worth?</b><span class="bx-desc">Put in your machines and shifts. See the hours and money in seconds.</span><span class="bx-go">Try the ROI calculator {AR}</span></span></a>')
cards_html = [card(a) for a in LIB]
cards_html[0] = cards_html[0].replace('class="ag-card"', 'class="ag-card ag-feat"', 1).replace('<em>', '<em class="ag-star">★ Start here</em><em>', 1)
cards_html.insert(4, tool)
lib = (f'<section class="bx-sec ag-sec" id="guides" data-scope><div class="wrap"><div class="ag-head"><span class="ba-topic">The library</span><h2>Every guide, one place</h2>'
       f'<p>{len(LIB)} short guides on OEE, downtime, old machines, traceability, rotomolding and more. Pick a topic or search above.</p></div>'
       f'<div class="ag-bar-w"><div class="bx-bar" role="group" aria-label="Filter guides by topic">{tabs}</div></div><div class="ag-grid lib">' + ''.join(cards_html) + '</div>'
       '<p class="bx-none" hidden>No guide matches yet. Try another word, or <a href="/contact">ask us</a>.</p></div></section>')
pilot = ('<section class="bx-sec" data-scope><div class="wrap"><a class="bn-card bn-pilot bn5-pilot" href="/pilot-pov"><span class="bn-body"><span class="bx-meta"><em>Pilot PoV</em></span>'
         f'<b>Stop reading. See it on your own machine.</b><span class="bx-desc">A 30-minute call, an on-site check of one machine and a short report. No obligation.</span><span class="btn btn-primary">Book a Pilot PoV {AR}</span></span><span class="bn-rings" aria-hidden="true"><i></i><i></i><i></i></span></a></div></section>')
p = os.path.join(PUB, 'resources.html'); s = open(p, encoding='utf8').read()
a0 = s.index('<section class="pv-hero'); b0 = s.index('<section class="cbn"')
s = s[:a0] + hero + sol_section(ARTS) + lib + '\n' + s[b0:]
if 'blogsol.css' not in s: s = s.replace('</head>', '<link rel="stylesheet" href="/blogsol.css?v=5">' + chr(10) + '</head>', 1)
s = re.sub(r'blogsol\.css\?v=\d+', 'blogsol.css?v=5', s)
s = deplain(s)
if 'blogz.css' not in s: s = s.replace('</head>', '<link rel="stylesheet" href="/blogz.css?v=7">' + chr(10) + '</head>', 1)
s = re.sub(r'(<meta property="og:title" content=")[^"]*"', lambda m: m.group(1) + 'Yantra24x7 Blog: Industrial IoT, OEE and Machine Monitoring Guides"', s); s = re.sub(r'blog5\.css\?v=\d+', 'blog5.css?v=9', s); s = re.sub(r'(?<!blog)art\.css\?v=\d+', 'art.css?v=3', s)
s = re.sub(r'<script src="/blog3\.js[^"]*" defer></script>\n?', '', s)
if 'blog5.js' not in s: s = s.replace('</body>', '<script src="/blog5.js?v=1" defer></script>\n</body>')
if 'art.css' not in s: s = re.sub(r'(<link rel="stylesheet" href="/blog3\.css\?v=\d+">)', r'\1<link rel="stylesheet" href="/art.css?v=1"><link rel="stylesheet" href="/blog5.css?v=2">', s)
s = re.sub(r'<title>[^<]*</title>', '<title>Industrial IoT, OEE &amp; Machine Monitoring Guides | Yantra24x7</title>', s)
DESC = f'{len(ARTS)} short guides for factory owners and plant managers: OEE, downtime, old machines, traceability, maintenance and choosing a monitoring system.'
s = re.sub(r'(<meta (?:name="description"|property="og:description") content=")[^"]*"', lambda m: m.group(1) + DESC + '"', s)
open(p, 'w', encoding='utf8').write(s)

# sitemap.xml
sm = os.path.join(PUB, 'sitemap.xml'); x = open(sm, encoding='utf8').read()
add = ''.join(f'  <url><loc>{SITE}/resources/{a["slug"]}</loc><lastmod>2026-11-30</lastmod><priority>0.6</priority></url>\n' for a in ARTS if f'/resources/{a["slug"]}<' not in x)
open(sm, 'w', encoding='utf8').write(x.replace('</urlset>', add + '</urlset>'))
print(len(ARTS), 'guides built ·', len(allq), 'questions')
