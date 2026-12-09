"""Blog v2 (editorial design). Rebuilds the main part of /resources and the 4 guides from the original copy saved in
deploy/_before_blog/, keeping each page's current head, menu, closing band and footer.  Run: python scripts/v4-blog2.py"""
import os, re, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB, SRC = os.path.join(ROOT, 'public'), os.path.join(ROOT, 'deploy', '_before_blog')
IMG = {  # slug: (image, w, h, photo, topic, filter key)
    'what-is-industrial-iot': ('/img/gateway-cut.webp?v=5', 1272, 856, False, 'Industrial IoT', 'iiot'),
    'what-is-oee': ('/img/products/production.webp', 670, 364, False, 'OEE', 'oee'),
    'why-cnc-machines-sit-idle': ('/img/solution/cnc.webp', 500, 500, True, 'CNC machines', 'cnc'),
    'rotomolding-cycle-control': ('/img/machines/rotomolding.webp', 1000, 640, False, 'Rotomolding', 'roto'),
}
ALT = {'what-is-industrial-iot': 'Yantra Connect Edge AI Accelerator, the box that connects factory machines', 'what-is-oee': 'OEE dashboard with sample data',
       'why-cnc-machines-sit-idle': 'CNC machine on a factory floor', 'rotomolding-cycle-control': 'Rotomolding machine'}
AR = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
SV = lambda d: f'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg>'
I_LINK = SV('<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>')
I_IN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3zM9 9h3.8v1.7h.1c.5-1 1.8-2 3.7-2 4 0 4.7 2.6 4.7 6V21h-4v-5.6c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9V21H9z"/></svg>'
I_WA = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.1-1.2-.2-.2-.5-.3Z"/></svg>'

def slugify(t): return re.sub(r'[^a-z0-9]+', '-', re.sub(r'<[^>]+>', '', t).lower()).strip('-')[:60]

def frame(slug, cls, lazy=True, chips=True):
    src, w, h, photo, topic, _ = IMG[slug]
    ch = ('<span class="ba-chip c1" aria-hidden="true"><i></i>Plain English</span><span class="ba-chip c2" aria-hidden="true"><b>✓</b>Worked examples</span>' if chips else '')
    ld = ' loading="lazy"' if lazy else ' fetchpriority="high"'
    return (f'<figure class="{cls}{" is-photo" if photo else ""}"><span class="ba-art"><img src="{src}" alt="{html.escape(ALT[slug])}" width="{w}" height="{h}"'
            f'{ld}></span>{ch}</figure>')

def card(slug, title, read, desc=''):
    src, w, h, photo, topic, key = IMG[slug]
    return (f'<a class="bx-card" data-t="{key}" href="/resources/{slug}"><span class="bx-img{" is-photo" if photo else ""}"><img src="{src}" alt="" width="{w}" height="{h}" loading="lazy"></span>'
            f'<span class="bx-body"><span class="bx-meta"><em>{topic}</em><small>{read}</small></span><b>{title}</b>' + (f'<span class="bx-desc">{desc}</span>' if desc else '') +
            f'<span class="bx-go">Read the guide {AR}</span></span></a>')

def swap(path, new):
    s = open(path, encoding='utf8').read()
    a = s.index('<section class="pv-hero'); b = s.index('<section class="cbn"')
    s = s[:a] + new + '\n' + s[b:]
    if 'blog.css' not in s:
        s = re.sub(r'(<link rel="stylesheet" href="/pages2\.css\?v=\d+">)', r'\1<link rel="stylesheet" href="/blog.css?v=3">', s, count=1)
    s = re.sub(r'blog\.css\?v=\d+', 'blog.css?v=3', s)
    s = re.sub(r'pages\.js\?v=\d+', 'pages.js?v=2', s)
    open(path, 'w', encoding='utf8').write(s)

def article(slug):
    o = open(os.path.join(SRC, 'resources', slug + '.html'), encoding='utf8').read()
    mid = o[o.index('<section class="rs-hero"'):o.index('<section class="cbn"')]
    h1 = re.search(r'<h1[^>]*>(.*?)</h1>', mid, re.S).group(1).strip()
    lead = re.search(r'<p class="rs-lead"[^>]*>(.*?)</p>', mid, re.S).group(1)
    meta = re.search(r'<p class="rs-meta"[^>]*>(.*?)</p>', mid, re.S).group(1)
    read = re.search(r'(\d+ min read)', meta).group(1); upd = meta.split('·')[-1].strip()
    crumb = re.search(r'<nav class="rs-crumb".*?<span>([^<]*)</span></nav>', mid, re.S).group(1)
    prose = re.search(r'<div class="wrap rs-w rs-prose">(.*?)</div></article>', mid, re.S).group(1)
    faq = re.search(r'<section class="faq-sec".*?</section>', mid, re.S)
    more = re.findall(r'<a class="rs-card" href="/resources/([^"]+)"><small>([^<]*)</small><b>([^<]*)</b>', mid)
    toc = []
    def h2(m):
        t = m.group(1); i = slugify(t); toc.append((i, re.sub(r'<[^>]+>', '', t))); return f'<h2 id="{i}">{t}</h2>'
    prose = re.sub(r'<h2>(.*?)</h2>', h2, prose)
    prose = prose.replace('<table class="rs-t">', '<div class="pg-tw"><table class="pg-t rs-t">').replace('</table>', '</table></div>')
    prose = re.sub(r'href="/contact">book a (?:pilot|Pilot PoV)</a>', 'href="/pilot-pov">book a Pilot PoV</a>', prose)
    topic = IMG[slug][4]; url = 'https://www.yantra24x7.com/resources/' + slug; title_txt = re.sub(r'<[^>]+>', '', h1)
    share = (f'<div class="ba-share" aria-label="Share this guide"><span>Share</span>'
             f'<button type="button" class="ba-sh" data-copy="{url}" aria-label="Copy link">{I_LINK}<em>Link copied</em></button>'
             f'<a class="ba-sh" href="https://www.linkedin.com/sharing/share-offsite/?url={url}" target="_blank" rel="noopener" aria-label="Share on LinkedIn">{I_IN}</a>'
             f'<a class="ba-sh" href="https://wa.me/?text={html.escape(title_txt)}%20{url}" target="_blank" rel="noopener" aria-label="Share on WhatsApp">{I_WA}</a></div>')
    hero = (f'<section class="pv-hero ba-hero" data-scope><div class="pv-grid" aria-hidden="true"></div><div class="wrap ba-hw">'
            f'<nav class="pv-crumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><a href="/resources">Blog</a><span>/</span><span aria-current="page">{crumb}</span></nav>'
            f'<div class="ba-tags" data-reveal><span class="ba-topic">{topic}</span><span>{read}</span><span>{upd}</span></div>'
            f'<h1 data-reveal style="--rd:.05s">{h1}</h1>'
            f'<p class="ba-lead" data-reveal style="--rd:.1s">{lead}</p>'
            f'<div class="ba-by" data-reveal style="--rd:.14s"><span class="ba-av" aria-hidden="true"><img src="/favicon-512.png" alt="" width="512" height="512"></span>'
            f'<span><b>By the Yantra24x7 team</b><small>Industrial IoT engineers · Coimbatore, India</small></span>{share}</div>'
            f'</div><div class="wrap">{frame(slug, "ba-cover", lazy=False)}</div></section>')
    side = (f'<aside class="ba-side"><nav class="bl-toc" aria-label="On this page"><b>In this guide <span class="ba-ring" aria-hidden="true"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15"/><circle class="p" cx="18" cy="18" r="15" pathLength="100"/></svg></span></b><ol>' +
            ''.join(f'<li><a href="#{i}">{t}</a></li>' for i, t in toc) + '</ol></nav></aside>')
    rail = ('<aside class="ba-rail"><div class="bl-box"><small>Next step</small><b>See it on your own machine</b><p>A 30-minute call, an on-site check of one machine and a short report. No obligation.</p>'
            f'<a class="btn btn-primary" href="/pilot-pov">Book a Pilot PoV {AR}</a><a class="bl-roi" href="/roi-calculator">Try the ROI calculator →</a></div></aside>')
    end = (f'<div class="ba-end"><div class="ba-author"><span class="ba-av big" aria-hidden="true"><img src="/favicon-512.png" alt="" width="512" height="512"></span><div><small>Written by</small><b>The Yantra24x7 team</b>'
           '<p>Engineers who connect CNC, molding, rotomolding and older machines on real shop floors in India and the US, every week.</p></div></div>'
           f'<div class="ba-endshare"><b>Found this useful?</b><p>Share it with your production or maintenance team.</p>{share}</div>'
           f'<div class="ba-cta"><span class="ba-cta-k">Pilot PoV</span><h2>Find the hidden hours on your own floor.</h2><p>One call, one machine checked, one short report on hidden capacity and likely savings.</p>'
           f'<div class="pg-btns"><a class="btn btn-primary" href="/pilot-pov">Book a Pilot PoV {AR}</a><a class="btn btn-line" href="/roi-calculator">Try the ROI calculator</a></div></div></div>')
    body = f'<section class="ba-sec" data-scope><div class="wrap ba-grid">{side}<article class="bl-art ba-art-body rs-prose">{prose}{end}</article>{rail}</div></section>'
    faqh = ''
    if faq:
        m = re.search(r'<h2[^>]*>(.*?)</h2>.*?<div class="faq-r[^"]*"[^>]*>(.*)</div></div></section>', faq.group(0), re.S)
        faqh = ('<section class="faq-sec" id="faq" aria-labelledby="faq-t" data-scope><div class="wrap faq-w"><div class="faq-l"><span class="eyebrow" data-reveal>Questions</span>'
                f'<h2 id="faq-t" class="words" data-words>{m.group(1)}</h2><p data-reveal style="--rd:.12s">Short answers about this guide.</p></div><div class="faq-r" data-reveal style="--rd:.1s">{m.group(2)}</div></div></section>')
    keep = ''
    if more:
        keep = ('<section class="ba-more" data-scope><div class="wrap"><div class="bx-head"><div><span class="ba-topic">Keep reading</span><h2>More guides for the shop floor</h2></div>'
                f'<a class="bx-all" href="/resources">All guides {AR}</a></div><div class="bx-grid">' + ''.join(card(sl, t, r) for sl, r, t in more if sl in IMG) + '</div></div></section>')
    swap(os.path.join(PUB, 'resources', slug + '.html'), hero + body + faqh + keep)

def index():
    o = open(os.path.join(SRC, 'resources.html'), encoding='utf8').read()
    mid = o[o.index('<section class="rs-hero"'):o.index('<section class="cbn"')]
    cards = re.findall(r'<a class="rs-card big" href="/resources/([^"]+)"><small>([^<]*)</small><h2 class="rs-ct">([^<]*)</h2><p>([^<]*)</p>', mid)
    soon = re.findall(r'<li>([^<]*)</li>', mid.split('More guides coming soon')[1]) if 'More guides coming soon' in mid else []
    f = cards[0]; fs, fw, fh, fp, ft, fk = IMG[f[0]]
    chips = '<button type="button" class="bx-f on" data-f="all">All guides</button>' + ''.join(
        f'<button type="button" class="bx-f" data-f="{IMG[s][5]}">{IMG[s][4]}</button>' for s, *_ in cards)
    hero = ('<section class="pv-hero bx-hero" data-scope><div class="pv-grid" aria-hidden="true"></div><div class="wrap bx-hw">'
            '<nav class="pv-crumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><span aria-current="page">Blog</span></nav>'
            '<span class="pv-eye" data-reveal><i></i>Guides for the shop floor</span>'
            '<h1 data-reveal style="--rd:.05s"><span class="h1-slogan">Yantra24x7 <span class="bl-hl">Blog</span></span> <span class="h1-keyword">Industrial IoT and OEE guides for factory owners and plant managers.</span></h1>'
            '<p class="pv-lead" data-reveal style="--rd:.1s">Factory know-how in plain English: short guides with worked examples and no jargon, written for the people who run the floor.</p>'
            f'<ul class="bx-facts" data-reveal style="--rd:.14s"><li><b>{len(cards)}</b> guides</li><li><b>~7</b> min each</li><li><b>0</b> jargon</li><li>Written by <b>engineers</b></li></ul>'
            '</div></section>')
    feat = (f'<a class="bx-feat" data-t="{fk}" href="/resources/{f[0]}"><span class="bx-fimg{" is-photo" if fp else ""}"><img src="{fs}" alt="" width="{fw}" height="{fh}" loading="lazy"><span class="bx-badge">★ Start here</span></span>'
            f'<span class="bx-fbody"><span class="bx-meta"><em>{ft}</em><small>{f[1]}</small></span><b>{f[2]}</b><span class="bx-desc">{f[3]}</span>'
            f'<span class="bx-by"><span class="ba-av" aria-hidden="true"><img src="/favicon-512.png" alt="" width="512" height="512"></span>By the Yantra24x7 team</span><span class="btn btn-primary">Read the guide {AR}</span></span></a>')
    guides = (f'<section class="bx-sec" id="guides" data-scope><div class="wrap"><div class="bx-bar" role="group" aria-label="Filter guides by topic">{chips}</div>'
              f'{feat}<div class="bx-grid">' + ''.join(card(s, t, r, d) for s, r, t, d in cards[1:]) + '</div>'
              '<p class="bx-none" hidden>No guide on this topic yet. More are coming soon.</p></div></section>')
    TOP = [('OEE software', '/products/oee-software', 'Score every machine'), ('Production monitoring', '/products/production-monitoring', 'Live status, every stop'),
           ('Machine health', '/products/machine-health', 'Warn before it breaks'), ('Part traceability', '/products/part-traceability', 'A record for every part'),
           ('Edge AI Accelerator', '/edge-ai-accelerator', 'The box that connects'), ('Integrations', '/integrations', 'FANUC, OPC UA, MTConnect'),
           ('CNC monitoring', '/machines/cnc', 'Any control, any age'), ('Rotomolding', '/rotomolding', 'RotoSight and PiatIQ')]
    topics = ('<section class="bx-sec bx-alt" data-scope><div class="wrap"><div class="bx-head"><div><span class="ba-topic">Go deeper</span><h2>Read by topic</h2></div></div>'
              '<ul class="bx-topics">' + ''.join(f'<li><a href="{u}"><b>{t}</b><small>{d}</small><span aria-hidden="true">→</span></a></li>' for t, u, d in TOP) + '</ul></div></section>')
    coming = ''
    if soon:
        coming = ('<section class="bx-sec" data-scope><div class="wrap"><div class="bx-head"><div><span class="ba-topic">On the way</span><h2>Coming soon</h2></div></div>'
                  '<ol class="bx-soon">' + ''.join(f'<li><span class="bx-soon-n">{k + 1:02d}</span><b>{x}</b><em>Coming soon</em></li>' for k, x in enumerate(soon)) + '</ol></div></section>')
    swap(os.path.join(PUB, 'resources.html'), hero + guides + topics + coming)

if __name__ == '__main__':
    index()
    for s in IMG: article(s)
    print('blog v2 built')
