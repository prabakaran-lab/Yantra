"""Blog home v3: hero with a fanned stack of guide cards + live search, a ticker of the questions the guides answer,
and a bento grid mixing guides with ROI and Pilot PoV tiles. Rebuilds the main part of public/resources.html only."""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib.util
spec = importlib.util.spec_from_file_location('b2', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'v4-blog2.py'))
b2 = importlib.util.module_from_spec(spec); spec.loader.exec_module(b2)
IMG, AR, PUB, SRC = b2.IMG, b2.AR, b2.PUB, b2.SRC

o = open(os.path.join(SRC, 'resources.html'), encoding='utf8').read()
mid = o[o.index('<section class="rs-hero"'):o.index('<section class="cbn"')]
cards = re.findall(r'<a class="rs-card big" href="/resources/([^"]+)"><small>([^<]*)</small><h2 class="rs-ct">([^<]*)</h2><p>([^<]*)</p>', mid)
soon = re.findall(r'<li>([^<]*)</li>', mid.split('More guides coming soon')[1])
data = {s: (r, t, d) for s, r, t, d in cards}

# questions answered in each guide (from the live article pages)
qs = []
for s in IMG:
    a = open(os.path.join(PUB, 'resources', s + '.html'), encoding='utf8').read()
    for i, t in re.findall(r'<h2 id="([^"]+)">([^<]+\?)</h2>', a):
        qs.append((s, i, t))

def img(s, cls):
    src, w, h, photo, topic, key = IMG[s]
    return f'<span class="{cls}{" is-photo" if photo else ""}"><img src="{src}" alt="" width="{w}" height="{h}" loading="lazy"></span>'

def tile(s, area, size):
    r, t, d = data[s]; src, w, h, photo, topic, key = IMG[s]
    words = (t + ' ' + d + ' ' + topic).lower().replace('"', '')
    return (f'<a class="bn-card bn-{size}" style="grid-area:{area}" data-t="{key}" data-q="{words}" href="/resources/{s}">{img(s, "bn-img")}'
            f'<span class="bn-body"><span class="bx-meta"><em>{topic}</em><small>{r}</small></span><b>{t}</b>'
            + (f'<span class="bx-desc">{d}</span>' if size != 's' else '') + f'<span class="bx-go">Read the guide {AR}</span></span></a>')

stack = ''.join(f'<a class="hs-card hs{k}" href="/resources/{s}" tabindex="-1" aria-hidden="true">{img(s, "hs-img")}<span class="hs-t"><em>{IMG[s][4]}</em><b>{data[s][1]}</b></span></a>'
                for k, s in enumerate(reversed(list(data))))
counts = {IMG[s][5]: 1 for s in data}
tabs = f'<button type="button" class="bx-f on" data-f="all">All <i>{len(data)}</i></button>' + ''.join(
    f'<button type="button" class="bx-f" data-f="{IMG[s][5]}">{IMG[s][4]} <i>1</i></button>' for s in data)

hero = f'''<section class="pv-hero bh-hero" data-scope><div class="pv-grid" aria-hidden="true"></div><span class="bh-blob b1" aria-hidden="true"></span><span class="bh-blob b2" aria-hidden="true"></span>
<div class="wrap bh-hw"><div class="bh-txt">
<nav class="pv-crumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><span aria-current="page">Blog</span></nav>
<span class="pv-eye" data-reveal><i></i>Guides for the shop floor</span>
<h1 data-reveal style="--rd:.05s"><span class="h1-slogan">Yantra24x7 <span class="bh-blog">Blog<svg viewBox="0 0 200 14" aria-hidden="true" preserveAspectRatio="none"><path d="M2 9C40 2 80 2 110 6s60 6 88-2"/></svg></span></span> <span class="h1-keyword">Industrial IoT and OEE guides for factory owners and plant managers.</span></h1>
<p class="pv-lead" data-reveal style="--rd:.1s">Factory know-how in plain English: short guides with worked examples and no jargon, written for the people who run the floor.</p>
<label class="bh-search" data-reveal style="--rd:.14s"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span class="sr-only">Search the guides</span><input type="search" id="bhq" placeholder="Search the guides: OEE, CNC, old machines…" autocomplete="off"><kbd>/</kbd></label>
<ul class="bh-facts" data-reveal style="--rd:.18s"><li><b>{len(data)}</b> guides</li><li><b>{len(qs)}</b> questions answered</li><li><b>~7</b> min each</li></ul>
</div><div class="bh-stack" aria-hidden="true">{stack}<span class="bh-badge"><i></i>New guides every month</span></div></div></section>'''

tick_items = ''.join(f'<a href="/resources/{s}#{i}"><i aria-hidden="true">?</i>{t}</a>' for s, i, t in qs)
ticker = (f'<section class="bh-tick" aria-label="Questions these guides answer"><div class="bh-tick-k">Questions answered</div>'
          f'<div class="bh-tick-m"><div class="bh-tick-in">{tick_items}<span aria-hidden="true" class="bh-dup">{tick_items}</span></div></div></section>')

slugs = list(data)
roi = ('<a class="bn-card bn-tool" style="grid-area:r" data-t="tool" href="/roi-calculator"><span class="bn-ico" aria-hidden="true">'
       '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="3"/><path d="M8 6h8M8 11h2M14 11h2M8 15h2M14 15h2M8 19h8"/></svg></span>'
       '<span class="bn-body"><span class="bx-meta"><em>Tool</em></span><b>What is your hidden capacity worth?</b><span class="bx-desc">Put in your machines and shifts. See the hours and money in seconds.</span><span class="bx-go">Try the ROI calculator ' + AR + '</span></span></a>')
pilot = ('<a class="bn-card bn-pilot" style="grid-area:p" data-t="tool" href="/pilot-pov"><span class="bn-body"><span class="bx-meta"><em>Pilot PoV</em></span>'
         '<b>Stop reading. See it on your own machine.</b><span class="bx-desc">A 30-minute call, an on-site check of one machine and a short report. No obligation.</span>'
         '<span class="btn btn-primary">Book a Pilot PoV ' + AR + '</span></span><span class="bn-rings" aria-hidden="true"><i></i><i></i><i></i></span></a>')
bento = (f'<section class="bx-sec bn-sec" id="guides" data-scope><div class="wrap"><div class="bn-top"><div><span class="ba-topic">Library</span><h2>Every guide, one place</h2></div>'
         f'<div class="bx-bar" role="group" aria-label="Filter guides by topic">{tabs}</div></div>'
         f'<div class="bn-grid">{tile(slugs[0], "f", "l")}{tile(slugs[1], "a", "s")}{roi}{tile(slugs[2], "c", "w")}{tile(slugs[3], "t", "w")}{pilot}</div>'
         '<p class="bx-none" hidden>No guide matches yet. Try another word, or <a href="/contact">ask us</a>.</p></div></section>')

TOP = [('OEE software', '/products/oee-software', 'Score every machine'), ('Production monitoring', '/products/production-monitoring', 'Live status, every stop'),
       ('Machine health', '/products/machine-health', 'Warn before it breaks'), ('Part traceability', '/products/part-traceability', 'A record for every part'),
       ('Edge AI Accelerator', '/edge-ai-accelerator', 'The box that connects'), ('Integrations', '/integrations', 'FANUC, OPC UA, MTConnect'),
       ('CNC monitoring', '/machines/cnc', 'Any control, any age'), ('Rotomolding', '/rotomolding', 'RotoSight and PiatIQ')]
topics = ('<section class="bx-sec bx-alt" data-scope><div class="wrap"><div class="bx-head"><div><span class="ba-topic">Go deeper</span><h2>Read by topic</h2></div></div>'
          '<ul class="bx-topics">' + ''.join(f'<li><a href="{u}"><b>{t}</b><small>{d}</small><span aria-hidden="true">→</span></a></li>' for t, u, d in TOP) + '</ul></div></section>')
coming = ('<section class="bx-sec" data-scope><div class="wrap"><div class="bx-head"><div><span class="ba-topic">On the way</span><h2>Coming soon</h2></div></div>'
          '<ol class="bx-soon">' + ''.join(f'<li><span class="bx-soon-n">{k + 1:02d}</span><b>{x}</b><em>Coming soon</em></li>' for k, x in enumerate(soon)) + '</ol></div></section>')

b2.swap(os.path.join(PUB, 'resources.html'), hero + ticker + bento + topics + coming)
p = os.path.join(PUB, 'resources.html'); s = open(p, encoding='utf8').read()
s = re.sub(r'blog\.css\?v=\d+', 'blog.css?v=4', s); s = re.sub(r'pages\.js\?v=\d+', 'pages.js?v=3', s)
open(p, 'w', encoding='utf8').write(s)
print('blog home v3:', len(data), 'guides,', len(qs), 'questions')
