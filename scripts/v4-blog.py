"""Blog (/resources) and the 4 guide pages in the content-v4 look: warm hero with an image card, trust strip,
article with a sticky "On this page" list, styled tables, two-column FAQ and picture cards for "Keep reading".
Safe to run more than once: it only rebuilds pages that still have the old layout."""
import os, re, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, 'public')
IMG = {
    'what-is-industrial-iot': ('/img/gateway-cut.webp?v=5', 'Yantra Connect Edge AI Accelerator, the box that connects factory machines', 1272, 856, False, 'Industrial IoT'),
    'what-is-oee': ('/img/products/production.webp', 'OEE dashboard with sample data', 670, 364, False, 'OEE'),
    'why-cnc-machines-sit-idle': ('/img/solution/cnc.webp', 'CNC machine on a factory floor', 500, 500, True, 'CNC machines'),
    'rotomolding-cycle-control': ('/img/machines/rotomolding.webp', 'Rotomolding machine', 1000, 640, False, 'Rotomolding'),
}
TRUST = '<div class="pv-trust" aria-label="Why trust Yantra24x7"><div class="wrap"><ul><li><b>Patented</b> technology</li><li><b>FANUC</b> Integrator</li><li><b>NASSCOM</b> DeepTech Club I4.0</li><li><b>150+</b> manufacturers</li><li>Made in <b>India</b></li></ul></div></div>'
ARROW = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
TOPICS = [('OEE software', '/products/oee-software'), ('Production monitoring', '/products/production-monitoring'), ('Machine health', '/products/machine-health'),
          ('Part traceability', '/products/part-traceability'), ('Edge AI Accelerator', '/edge-ai-accelerator'), ('Machine integrations', '/integrations'),
          ('CNC machine monitoring', '/machines/cnc'), ('Rotomolding monitoring', '/rotomolding')]

def slugify(t): return re.sub(r'[^a-z0-9]+', '-', re.sub(r'<[^>]+>', '', t).lower()).strip('-')[:60]

def vis(slug, rd='.12s'):
    src, alt, w, h, photo, _ = IMG[slug]
    return (f'<figure class="pv-vis{" pv-photo" if photo else ""}" data-reveal style="--rd:{rd}"><span class="pv-glow" aria-hidden="true"></span>'
            f'<span class="pv-card"><img src="{src}" alt="{html.escape(alt)}" width="{w}" height="{h}" fetchpriority="high"></span>'
            f'<span class="pv-chip c1" aria-hidden="true"><i></i>Plain English</span><span class="pv-chip c2" aria-hidden="true"><b>✓</b>Worked examples</span></figure>')

def card(slug, title, read, desc=None):
    src, alt, w, h, photo, tag = IMG[slug]
    return (f'<a class="bl-card" href="/resources/{slug}"><span class="bl-img{" bl-photo" if photo else ""}"><img src="{src}" alt="" width="{w}" height="{h}" loading="lazy"></span>'
            f'<span class="bl-body"><span class="bl-tags"><em>{tag}</em><small>{read}</small></span><b>{title}</b>' + (f'<span class="bl-desc">{desc}</span>' if desc else '') +
            f'<span class="bl-go">Read the guide {ARROW}</span></span></a>')

def fix_head(s):
    if 'pages.css' not in s:
        s = s.replace('</head>', '<link rel="stylesheet" href="/pages.css?v=7">\n</head>', 1)
    return re.sub(r'pages\.css\?v=\d+', 'pages.css?v=7', s)

def main_open(s):
    return re.sub(r'(<main>\s*)+', '<main class="pv">\n', s, count=1)

def faq2col(sec):
    m = re.search(r'<h2[^>]*>(.*?)</h2>.*?<div class="faq-r[^"]*"[^>]*>(.*)</div></div></section>', sec, re.S)
    if not m: return sec
    return ('<section class="faq-sec" id="faq" aria-labelledby="faq-t" data-scope><div class="wrap faq-w"><div class="faq-l"><span class="eyebrow" data-reveal>Questions</span>'
            f'<h2 id="faq-t" class="words" data-words>{m.group(1)}</h2><p data-reveal style="--rd:.12s">Short answers about this guide.</p></div>'
            f'<div class="faq-r" data-reveal style="--rd:.1s">{m.group(2)}</div></div></section>')

def article(path, slug):
    s = open(path, encoding='utf8').read()
    if 'class="bl-art"' in s: return False
    a = s.index('<section class="rs-hero"'); b = s.index('<section class="cbn"')
    mid = s[a:b]
    h1 = re.search(r'<h1[^>]*>(.*?)</h1>', mid, re.S).group(1).strip()
    lead = re.search(r'<p class="rs-lead"[^>]*>(.*?)</p>', mid, re.S).group(1)
    meta = re.search(r'<p class="rs-meta"[^>]*>(.*?)</p>', mid, re.S).group(1)
    read = re.search(r'(\d+ min read)', meta).group(1)
    crumb = re.search(r'<nav class="rs-crumb".*?<span>([^<]*)</span></nav>', mid, re.S).group(1)
    prose = re.search(r'<div class="wrap rs-w rs-prose">(.*?)</div></article>', mid, re.S).group(1)
    faq = re.search(r'<section class="faq-sec".*?</section>', mid, re.S)
    more = re.findall(r'<a class="rs-card" href="/resources/([^"]+)"><small>([^<]*)</small><b>([^<]*)</b>', mid)
    # ids for the "On this page" list
    toc = []
    def h2id(m):
        t = m.group(1); i = slugify(t); toc.append((i, re.sub(r'<[^>]+>', '', t))); return f'<h2 id="{i}">{t}</h2>'
    prose = re.sub(r'<h2>(.*?)</h2>', h2id, prose)
    prose = prose.replace('<table class="rs-t">', '<div class="pg-tw"><table class="pg-t rs-t">').replace('</table>', '</table></div>')
    prose = prose.replace('href="/contact">book a pilot</a>', 'href="/pilot-pov">book a Pilot PoV</a>').replace('href="/contact">book a Pilot PoV</a>', 'href="/pilot-pov">book a Pilot PoV</a>')
    tag = IMG[slug][5]
    hero = (f'<section class="pv-hero bl-hero" data-scope><div class="pv-grid" aria-hidden="true"></div><div class="wrap pv-hw"><div class="pv-hc">'
            f'<nav class="pv-crumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><a href="/resources">Blog</a><span>/</span><span aria-current="page">{crumb}</span></nav>'
            f'<span class="pv-eye" data-reveal><i></i>Guide · {tag}</span>'
            f'<h1 data-reveal style="--rd:.05s"><span class="h1-slogan">{h1}</span></h1>'
            f'<p class="pv-lead" data-reveal style="--rd:.1s">{lead}</p>'
            f'<p class="bl-meta" data-reveal style="--rd:.14s"><span class="bl-av" aria-hidden="true">Y</span><span><b>By the Yantra24x7 team</b>{read} · {meta.split("·")[-1].strip()}</span></p>'
            f'</div>{vis(slug)}</div></section>{TRUST}')
    side = ('<aside class="bl-side"><nav class="bl-toc" aria-label="On this page"><b>On this page</b><ol>' +
            ''.join(f'<li><a href="#{i}">{t}</a></li>' for i, t in toc) + '</ol></nav>'
            '<div class="bl-box"><small>Next step</small><b>See it on your own machine</b><p>A 30-minute call, an on-site check of one machine and a short report.</p>'
            f'<a class="btn btn-primary" href="/pilot-pov">Book a Pilot PoV {ARROW}</a><a class="bl-roi" href="/roi-calculator">Try the ROI calculator →</a></div></aside>')
    art = f'<section class="pv-sec bl-sec" data-scope><div class="wrap bl-grid">{side}<article class="bl-art rs-prose">{prose}</article></div></section>'
    keep = ''
    if more:
        keep = ('<section class="pv-sec pv-alt" data-scope><div class="wrap pv-w"><div class="pv-sh"><span class="pv-k" data-reveal>More</span><h2 data-reveal>Keep reading</h2></div>'
                '<div class="bl-cards">' + ''.join(card(sl, t, r) for sl, r, t in more if sl in IMG) + '</div></div></section>')
    new = hero + art + (faq2col(faq.group(0)) if faq else '') + keep + '\n'
    s = s[:a] + new + s[b:]
    s = main_open(fix_head(s))
    open(path, 'w', encoding='utf8').write(s)
    return True

def index(path):
    s = open(path, encoding='utf8').read()
    if 'class="bl-cards' in s: return False
    a = s.index('<section class="rs-hero"'); b = s.index('<section class="cbn"')
    mid = s[a:b]
    cards = re.findall(r'<a class="rs-card big" href="/resources/([^"]+)"><small>([^<]*)</small><h2 class="rs-ct">([^<]*)</h2><p>([^<]*)</p>', mid)
    soon = re.findall(r'<li>([^<]*)</li>', mid.split('More guides coming soon')[1]) if 'More guides coming soon' in mid else []
    hero = ('<section class="pv-hero" data-scope><div class="pv-grid" aria-hidden="true"></div><div class="wrap pv-hw"><div class="pv-hc">'
            '<nav class="pv-crumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><span aria-current="page">Blog</span></nav>'
            '<span class="pv-eye" data-reveal><i></i>Blog · Guides</span>'
            '<h1 data-reveal style="--rd:.05s"><span class="h1-slogan">Yantra24x7 <span class="bl-hl">Blog</span></span> <span class="h1-keyword">Industrial IoT and OEE guides for factory owners and plant managers.</span></h1>'
            '<p class="pv-lead" data-reveal style="--rd:.1s">Short guides with worked examples and no jargon. Written for the people who run the floor.</p>'
            f'<div data-reveal style="--rd:.14s"><div class="pg-btns"><a class="btn btn-primary" href="#guides">Read the guides {ARROW}</a><a class="btn btn-line" href="/roi-calculator">Try the ROI calculator</a></div></div>'
            '</div>' + vis('what-is-oee').replace('Plain English', f'{len(cards)} guides') + '</div></section>' + TRUST)
    first, rest = cards[0], cards[1:]
    feat = (f'<a class="bl-feat" href="/resources/{first[0]}"><span class="bl-img{" bl-photo" if IMG[first[0]][4] else ""}"><img src="{IMG[first[0]][0]}" alt="" width="{IMG[first[0]][2]}" height="{IMG[first[0]][3]}" loading="lazy"></span>'
            f'<span class="bl-body"><span class="bl-tags"><em>Start here · {IMG[first[0]][5]}</em><small>{first[1]}</small></span><b>{first[2]}</b><span class="bl-desc">{first[3]}</span><span class="bl-go">Read the guide {ARROW}</span></span></a>')
    guides = ('<section class="pv-sec" id="guides" data-scope><div class="wrap pv-w"><div class="pv-sh"><span class="pv-k" data-reveal>01</span><h2 data-reveal>Start here</h2></div>'
              f'<p class="pv-intro" data-reveal>New to machine monitoring? Read these first. Each one takes less than ten minutes.</p>{feat}'
              '<div class="bl-cards">' + ''.join(card(sl, t, r, d) for sl, r, t, d in rest) + '</div></div></section>')
    topics = ('<section class="pv-sec pv-alt" data-scope><div class="wrap pv-w"><div class="pv-sh"><span class="pv-k" data-reveal>02</span><h2 data-reveal>Read by topic</h2></div>'
              '<p class="pv-intro" data-reveal>Go deeper on one subject. Each page explains it in plain words and shows how Yantra24x7 does it.</p>'
              '<ul class="bl-topics" data-reveal>' + ''.join(f'<li><a href="{u}">{t}<span aria-hidden="true">→</span></a></li>' for t, u in TOPICS) + '</ul></div></section>')
    coming = ''
    if soon:
        coming = ('<section class="pv-sec" data-scope><div class="wrap pv-w"><div class="pv-sh"><span class="pv-k" data-reveal>03</span><h2 data-reveal>More guides coming soon</h2></div>'
                  '<ul class="pv-list c2" data-reveal>' + ''.join(f'<li><i class="pv-ic" aria-hidden="true">✎</i><span>{x}</span></li>' for x in soon) + '</ul></div></section>')
    s = s[:a] + hero + guides + topics + coming + '\n' + s[b:]
    s = main_open(fix_head(s))
    open(path, 'w', encoding='utf8').write(s)
    return True

if __name__ == '__main__':
    print('index', index(os.path.join(PUB, 'resources.html')))
    for slug in IMG:
        print(slug, article(os.path.join(PUB, 'resources', slug + '.html'), slug))
