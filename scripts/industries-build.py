"""Builds /industries (hub) and the 9 industry pages from scripts/ind_content.py.
Shares the header, menu, closing band and footer with the other v4 pages.  Run:  python scripts/industries-build.py"""
import importlib.util, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
spec = importlib.util.spec_from_file_location('v4b', os.path.join(HERE, 'v4-build.py'))
v4 = importlib.util.module_from_spec(spec); spec.loader.exec_module(v4)
from ind_content import HUB, IND, ICONS, TOOLS, BOOK

SITE, PUB, ARROW = v4.SITE, v4.PUB, v4.ARROW
esc, strip, btns, icon = v4.esc, v4.strip, v4.btns, v4.icon
V = '1'  # bump to refresh ind.css / ind.js / images in browsers

def svg(d, s=22, w=2):
    return f'<svg viewBox="0 0 24 24" width="{s}" height="{s}" fill="none" stroke="currentColor" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg>'

TI = {  # tool icons
  'mes': '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 13h8M8 16h5"/>',
  'trace': '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3M21 14v7h-7M17 21v-4"/>',
  'flame': '<path d="M12 22c4 0 7-2.7 7-7 0-4-3-6-4-9-1 2-2 3-4 3 0-2-1-4-3-6 0 4-3 7-3 12 0 4.3 3 7 7 7Z"/>',
  'balloon': '<circle cx="7" cy="7" r="3.5"/><circle cx="17" cy="17" r="3.5"/><path d="M7 10.5V14a3 3 0 0 0 3 3h3.5"/>',
  'prog': '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13 5l-2 14"/>', 'oee': '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  'health': '<path d="M3 12h4l2-5 4 10 2-5h6"/>', 'paper': '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="m9 12 2 2 4-4M9 7h6"/>',
  'bell': '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  'erp': '<path d="M4 8h12M12 4l4 4-4 4M20 16H8M12 12l-4 4 4 4"/>',
  'tool': '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4 2.6-2.6Z"/>',
  'energy': '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>',
  'roto': '<circle cx="12" cy="12" r="3"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
  'temp': '<path d="M14 14.8V5a2 2 0 1 0-4 0v9.8a4 4 0 1 0 4 0Z"/><path d="M12 9v7"/>',
}
CHECK = '<path d="m5 12.5 4.5 4.5L19 7.5"/>'

def tools_of(t):
    if t in TOOLS: return [t]
    parts = t.split(' and ')
    return parts if all(p in TOOLS for p in parts) else [t]

def pill(name):
    href, ic = TOOLS.get(name, ('/products', 'mes'))
    short = name.replace(' (digital ballooning)', '')
    sub = '<small>digital ballooning</small>' if 'ballooning' in name else ''
    return f'<a class="ind-tool" href="{href}"><i>{svg(TI[ic], 16)}</i><span>{short}{sub}</span></a>'

def head_block(h, k, left=False):
    return (f'<div class="ind-sh{" l" if left else ""}"><span class="ind-k" data-reveal>{k:02d}</span>'
            f'<h2 data-reveal style="--rd:.04s">{h}</h2></div>')

def sentences(p): return [s for s in re.split(r'(?<=[.;])\s+(?=[A-Z])', p) if s]

# ---------- small illustrations (decorative; the words stay in the copy) ----------
def balloon_vis():
    pts = [(12, 74), (24, 42), (40, 66), (52, 28), (68, 60), (86, 78)]
    dots = ''.join(f'<span class="bl-dot {"done" if i < 3 else "pause" if i == 3 else "todo"}" style="left:{x}%;top:{y}%;--d:{i * .18:.2f}s"><b>{i + 1}</b></span>' for i, (x, y) in enumerate(pts))
    return (f'<figure class="ind-bl" aria-hidden="true" data-reveal style="--rd:.1s"><div class="bl-sheet"><span class="bl-hd"><i></i>Process plan · numbered checkpoints</span>'
            f'<svg class="bl-part" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M6 80 L6 30 Q6 18 18 18 L46 18 L52 8 L82 8 Q94 8 94 20 L94 80 Q94 90 84 90 L16 90 Q6 90 6 80Z"/><circle cx="34" cy="54" r="12"/><circle cx="70" cy="58" r="8"/></svg>'
            f'{dots}<span class="bl-tag" style="left:52%;top:28%">Paused · resumes here</span></div>'
            f'<figcaption class="bl-key"><span><i class="done"></i>Recorded</span><span><i class="pause"></i>Paused at a checkpoint</span><span><i class="todo"></i>Still to do</span></figcaption></figure>')

def interlock_vis():
    return ('<figure class="ind-il" aria-hidden="true" data-reveal style="--rd:.1s">'
            f'<div class="il-n"><i>{svg(TI["trace"], 20)}</i><b>Part scanned</b><small>before the next operation</small></div><span class="il-ar"></span>'
            f'<div class="il-n il-q"><i>{svg(TI["mes"], 20)}</i><b>Record checked</b><small>previous step passed? right model?</small></div>'
            '<div class="il-out"><div class="il-ok"><b>✓</b><span>Yes: the machine starts the part</span></div>'
            '<div class="il-no"><b>✕</b><span>No: the machine will not start the part</span></div></div></figure>')

def network_vis():
    return ('<figure class="ind-net" aria-hidden="true" data-reveal style="--rd:.1s"><div class="net-in"><span class="net-lb">Inside your plant network</span>'
            f'<div class="net-row"><span class="net-n"><i>{svg(ICONS["precision-engineering"], 20)}</i>Machines</span><span class="net-ar"></span>'
            f'<span class="net-n"><img src="/img/gateway-cut.webp?v=5" alt="" width="60" height="40">Edge AI Accelerator</span><span class="net-ar"></span>'
            f'<span class="net-n"><i>{svg(TI["mes"], 20)}</i>Plant server</span></div></div>'
            '<div class="net-dmz"><span>DMZ</span><small>controlled connection point</small></div>'
            f'<div class="net-out"><span class="net-n"><i>{svg(TI["erp"], 20)}</i>ERP</span><small>approved summaries only</small></div></figure>')

def meters_vis():
    tiles = [('energy', 'Energy per part or batch'), ('health', 'Power drawn while machines sit idle'), ('temp', 'Compressed-air leak patterns'), ('oee', 'Peak demand')]
    return ('<ul class="ind-met" data-reveal style="--rd:.1s">' + ''.join(f'<li><i>{svg(TI[k], 20)}</i><span>{t}</span></li>' for k, t in tiles) + '</ul>')

ASIDE = {
  'states': lambda: ('<figure class="ind-st" aria-hidden="true" data-reveal style="--rd:.1s"><span class="st-hd">One machine, one shift</span><div class="st-bar">'
                     '<i class="s-run" style="flex:46">Running</i><i class="s-set" style="flex:18">Setup</i><i class="s-wait" style="flex:12">Waiting</i><i class="s-idle" style="flex:9">Idle</i><i class="s-al" style="flex:6">Alarm</i><i class="s-bd" style="flex:9">Breakdown</i></div>'
                     '<small>Illustration: each kind of time is recorded separately.</small></figure>'),
  'hold': lambda: ('<figure class="ind-chain" aria-hidden="true" data-reveal style="--rd:.1s">' + ''.join(f'<span><b>{i + 1}</b>{t}</span>' for i, t in enumerate(['Deviation raised', 'Part held', 'Authorized decision', 'Linked to the serial number'])) + '</figure>'),
  'paper': lambda: ('<figure class="ind-vs" aria-hidden="true" data-reveal style="--rd:.1s"><div class="vs-a"><b>Paper</b><span>Filled in after the work</span><span>Entries go missing</span><span>Hours to review</span></div>'
                    '<div class="vs-b"><b>Yantra24x7</b><span>Recorded as it happens</span><span>Missing steps flagged</span><span>Searchable by batch or serial</span></div></figure>'),
  'qa': lambda: ('<figure class="ind-chain" aria-hidden="true" data-reveal style="--rd:.1s">' + ''.join(f'<span><b>✓</b>{t}</span>' for t in ['What is recorded', 'Who approves it', 'When a batch can be released']) + '<em>Decided by your quality team</em></figure>'),
  'test': lambda: ('<figure class="ind-chain" aria-hidden="true" data-reveal style="--rd:.1s">' + ''.join(f'<span><b>{i + 1}</b>{t}</span>' for i, t in enumerate(['Pressure', 'Leak', 'Flow', 'Functional'])) + '<em>Stored against the final serial number</em></figure>'),
  'cbe': lambda: ('<figure class="ind-pin" aria-hidden="true" data-reveal style="--rd:.1s"><i>' + svg('<path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="10" r="2.5"/>', 28) + '</i><b>Coimbatore</b><small>Built here, next door to the pump makers</small></figure>'),
  'us': lambda: ('<figure class="ind-pin" aria-hidden="true" data-reveal style="--rd:.1s"><i>' + svg('<path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="10" r="2.5"/>', 28) + '</i><b>Farmington Hills, Michigan</b><small>Rotomolding support across North America</small></figure>'),
  'cycle': lambda: ('<figure class="ind-chain" aria-hidden="true" data-reveal style="--rd:.1s">' + ''.join(f'<span><b>{i + 1}</b>{t}</span>' for i, t in enumerate(['Heating', 'Cooling', 'Unloading'])) + '<em>Reject cycle compared with good cycles</em></figure>'),
  'mes': lambda: ('<figure class="ind-chain" aria-hidden="true" data-reveal style="--rd:.1s">' + ''.join(f'<span><b>{i + 1}</b>{t}</span>' for i, t in enumerate(['Order', 'Setup', 'Each step and check', 'Finished lot'])) + '</figure>'),
}

def sec(s, k, alt):
    kind, h = s[0], s[1]
    cls = 'ind-sec' + (' alt' if alt else '')
    if kind == 'ed':
        aside = ASIDE[s[3]]() if len(s) > 3 else ''
        return (f'<section class="{cls}" data-scope><div class="wrap ind-w ind-ed{" has-aside" if aside else ""}"><div>{head_block(h, k, True)}'
                f'<p class="ind-p" data-reveal style="--rd:.08s">{s[2]}</p></div>{aside}</div></section>')
    if kind == 'map':
        rows = ''.join(f'<li><span class="mp-need"><i>{svg(CHECK, 14, 2.6)}</i>{need}</span><span class="mp-ar" aria-hidden="true"></span>'
                       f'<span class="mp-tools">{"".join(pill(t) for t in tools_of(tool))}</span></li>' for need, tool in s[2])
        foot = f'<p class="ind-foot" data-reveal>{s[3]}</p>' if s[3] else ''
        return (f'<section class="{cls} ind-mapsec" data-scope><div class="wrap ind-w">{head_block(h, k)}'
                f'<div class="ind-map" data-reveal><div class="mp-hd"><span>What you need</span><span>Yantra24x7 tool</span></div><ul>{rows}</ul></div>{foot}</div></section>')
    if kind == 'balloon':
        return (f'<section class="{cls}" data-scope><div class="wrap ind-w ind-ed has-aside"><div>{head_block(h, k, True)}'
                f'<p class="ind-p" data-reveal style="--rd:.08s">{s[2]}</p></div>{balloon_vis()}</div></section>')
    if kind == 'interlock':
        return (f'<section class="{cls}" data-scope><div class="wrap ind-w ind-ed has-aside"><div>{head_block(h, k, True)}'
                f'<p class="ind-p" data-reveal style="--rd:.08s">{s[2]}</p></div>{interlock_vis()}</div></section>')
    if kind == 'network':
        return (f'<section class="{cls}" data-scope><div class="wrap ind-w">{head_block(h, k)}'
                f'<p class="ind-p c" data-reveal style="--rd:.08s">{s[2]}</p>{network_vis()}</div></section>')
    if kind == 'meters':
        return (f'<section class="{cls}" data-scope><div class="wrap ind-w ind-ed has-aside"><div>{head_block(h, k, True)}'
                f'<p class="ind-p" data-reveal style="--rd:.08s">{s[2]}</p></div>{meters_vis()}</div></section>')
    if kind == 'ticks':
        items = ''.join(f'<li>{icon(x)}<span>{x}</span></li>' for x in s[2])
        return f'<section class="{cls}" data-scope><div class="wrap ind-w">{head_block(h, k)}<ul class="ind-ticks n{len(s[2])}" data-reveal>{items}</ul></div></section>'
    if kind == 'example':
        st = sentences(s[2])
        items = ''.join(f'<li><span class="ex-n">{i + 1}</span><p>{x}</p></li>' for i, x in enumerate(st))
        return (f'<section class="{cls} ind-exsec" data-scope><div class="wrap ind-w">{head_block(h, k)}'
                f'<div class="ind-ex" data-reveal><span class="ex-lb"><i></i>On the shop floor</span><ol class="n{len(st)}">{items}</ol></div></div></section>')
    if kind == 'outcomes':
        items = ''.join(f'<li><i>{svg(CHECK, 18, 2.6)}</i><span>{x}</span></li>' for x in s[2])
        return f'<section class="ind-sec ind-out" data-scope><div class="wrap ind-w">{head_block(h, k)}<ul class="n{len(s[2])}" data-reveal>{items}</ul></div></section>'
    if kind == 'quote':
        _, h, lead, q, name, role, logo, big = s
        who = f'<img src="{logo}" alt="ELGi" width="498" height="220" loading="lazy">' if logo else f'<span class="q-av">{name.split()[1][0]}</span>'
        num = f'<span class="q-big" aria-hidden="true">{big}</span>' if big else ''
        return (f'<section class="{cls}" data-scope><div class="wrap ind-w">{head_block(h, k)}<p class="ind-p c" data-reveal style="--rd:.08s">{lead}</p>'
                f'<figure class="ind-q" data-reveal style="--rd:.12s">{num}<blockquote><p>“{q}”</p></blockquote>'
                f'<figcaption>{who}<span><b>{name}</b><small>{role}</small></span></figcaption></figure></div></section>')
    if kind == 'cta':
        steps = re.split(r', then |, ', s[2].split(': ', 1)[1].rstrip('.'))
        st = ''.join(f'<li><b>{i + 1}</b><span>{x[0].upper() + x[1:]}</span></li>' for i, x in enumerate(steps))
        return (f'<section class="ind-cta" data-scope><div class="wrap ind-w"><div class="cta-in" data-reveal><div><span class="ind-eye">Pilot PoV</span><h2>{h}</h2>'
                f'<p>{s[2]}</p>{btns(s[3])}</div><ol>{st}</ol></div></div></section>')
    raise ValueError(kind)

def schema(crumbs, url, faqs, service=None):
    g = [{'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': SITE + u} for i, (n, u) in enumerate(crumbs)]},
         {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': strip(a)}} for q, a in faqs]}]
    if service:
        g.append({'@type': 'Service', 'name': service[0], 'serviceType': service[0], 'provider': {'@type': 'Organization', 'name': 'Yantra24x7', 'url': SITE + '/'},
                  'areaServed': ['India', 'United States'], 'description': service[1], 'url': url})
    return json.dumps({'@context': 'https://schema.org', '@graph': g}, ensure_ascii=False)

def page(path, title, desc, ld, hero, body, faq_title, faqs):
    url = SITE + path
    head = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Yantra24x7">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}/img/industries/{path.strip('/').split('/')[-1]}.webp">
<meta name="twitter:card" content="summary_large_image">
{v4.HEAD_LINKS}<script type="application/ld+json">{ld}</script>{v4.HEAD_TAIL}<link rel="stylesheet" href="/pages.css?v=8"><link rel="stylesheet" href="/pages2.css?v=2"><link rel="stylesheet" href="/ind.css?v={V}">
</head>
'''
    items = ''.join(f'<details{" open" if i == 0 else ""}><summary>{q}</summary><p>{a}</p></details>' for i, (q, a) in enumerate(faqs))
    faq = (f'<section class="faq-sec" id="faq" aria-labelledby="faq-t" data-scope><div class="wrap faq-w"><div class="faq-l"><span class="eyebrow" data-reveal>Questions</span>'
           f'<h2 id="faq-t" class="words" data-words>{faq_title}</h2><p data-reveal style="--rd:.12s">Short answers for plant managers.</p></div>'
           f'<div class="faq-r" data-reveal style="--rd:.1s">{items}</div></div></section>')
    tail = v4.TAIL.replace('</body>', '<script src="/pages.js?v=1" defer></script>\n</body>') if 'pages.js' not in v4.TAIL else v4.TAIL
    out = head + v4.TOP + '<main class="pv ind">\n' + hero + '\n' + body + '\n' + faq + '\n' + tail
    f = os.path.join(PUB, *path.strip('/').split('/')) + '.html'
    os.makedirs(os.path.dirname(f), exist_ok=True)
    open(f, 'w', encoding='utf8').write(out)
    return path

def hero(crumbs, eyebrow, h1a, h1b, lead, bt, img, alt, chips, short):
    cr = '<a href="/">Home</a>' + ''.join('<span>/</span>' + (f'<a href="{u}">{n}</a>' if u else f'<span aria-current="page">{n}</span>') for n, u in crumbs)
    return f"""<section class="pv-hero ind-hero" data-scope><div class="pv-grid" aria-hidden="true"></div><div class="wrap pv-hw"><div class="pv-hc">
  <nav class="pv-crumb" aria-label="Breadcrumb">{cr}</nav>
  <span class="pv-eye" data-reveal><i></i>{eyebrow}</span>
  <h1 data-reveal style="--rd:.05s"><span class="h1-slogan">{h1a}</span> <span class="h1-keyword">{h1b}</span></h1>
  <p class="pv-lead" data-reveal style="--rd:.1s">{lead}</p>
  <div data-reveal style="--rd:.14s">{btns(bt)}</div>
</div><figure class="pv-vis pv-photo" data-reveal style="--rd:.12s"><span class="pv-glow" aria-hidden="true"></span><span class="pv-card"><img src="{img}?v={V}" alt="{esc(alt)}" width="1000" height="800" fetchpriority="high"></span>
  <span class="pv-chip c1" aria-hidden="true"><i></i>{chips[0]}</span><span class="pv-chip c2" aria-hidden="true"><b>✓</b>{chips[1]}</span><span class="pv-ring r1" aria-hidden="true"></span><span class="pv-ring r2" aria-hidden="true"></span></figure></div></section>
<section class="ind-short" data-scope><div class="wrap ind-w"><div class="sa" data-reveal><span class="sa-lb"><i>{svg('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/><path d="M8 10h8M8 14h5"/>', 22)}</i>Short answer</span><p>{short}</p></div></div></section>"""

ALT = {'aerospace': 'Machined aerospace part held in a fixture', 'auto-components': 'Robot welding line at an auto component plant',
       'precision-engineering': 'CNC machining center cutting a precision part', 'defense': 'Heavy manufacturing plant with an overhead crane',
       'medical-devices': 'Engineer in a clean white coat checking records on a tablet', 'pumps-valves': 'Cast valve body with its heat code marked',
       'energy': 'Welder joining a heavy steel part for power equipment', 'rotomolding': 'Multi-arm rotomolding machine',
       'injection-molding': 'Injection molding machine on a factory floor'}

def ind_cards(items, cls='ind-grid'):
    return (f'<ul class="{cls}" data-reveal>' + ''.join(
        f'<li><a href="/industries/{d["slug"]}"><span class="ig-img"><img src="/img/industries/{d["slug"]}-sm.webp?v={V}" alt="" width="500" height="400" loading="lazy"></span>'
        f'<span class="ig-b"><i>{svg(ICONS[d["slug"]], 20)}</i><b>{d["name"]}</b><small>{d["line"]}</small><em>Explore {ARROW}</em></span></a></li>' for d in items) + '</ul>')

def build_ind(d):
    path = '/industries/' + d['slug']
    crumbs = [('Industries', '/industries'), (d['name'], None)]
    h = hero(crumbs, d['eyebrow'], d['h1a'], d['h1b'], d['lead'], d['btns'], f'/img/industries/{d["slug"]}.webp', ALT[d['slug']], d['chips'], d['short'])
    body, k, alt = '', 0, False
    for s in d['secs']:
        if s[0] != 'cta': k += 1; alt = not alt
        body += sec(s, k, alt)
    others = [x for x in IND if x['slug'] != d['slug']]
    body += (f'<section class="ind-sec ind-more" data-scope><div class="wrap ind-w"><div class="ind-sh"><span class="ind-eye">Industries</span><h2 data-reveal>Other industries Yantra24x7 serves</h2></div>'
             f'{ind_cards(others, "ind-grid sm")}<p class="ind-all" data-reveal><a href="/industries">See all industries {ARROW}</a></p></div></section>')
    svc = d['name'] if d['slug'] != 'energy' else 'Energy and power equipment'
    ld = schema([('Home', '/'), ('Industries', '/industries'), (d['name'], path)], SITE + path, d['faqs'], (svc + ' manufacturing solutions', d['short']))
    return page(path, d['title'], d['desc'], ld, h, body, d['faq_title'], d['faqs'])

def build_hub():
    d = HUB
    h = hero([('Industries', None)], d['eyebrow'], d['h1a'], d['h1b'], d['lead'], d['btns'], '/img/industries/industries.webp',
             'Aerospace, auto component, medical device and injection molding production', ('9 industries', 'Old machines too'), d['short'])
    qs = ['Is every machine working?', 'Was every step done right?', 'Can we prove it later?']
    qi = [TI['oee'], CHECK, TI['trace']]
    body = (f'<section class="ind-sec alt" data-scope><div class="wrap ind-w">{head_block(d["h2_list"], 1)}{ind_cards(IND)}</div></section>'
            f'<section class="ind-sec" data-scope><div class="wrap ind-w">{head_block(d["h2_common"], 2)}<p class="ind-p c" data-reveal style="--rd:.08s">{d["common"]}</p>'
            f'<ol class="ind-three" data-reveal>' + ''.join(f'<li><i>{svg(qi[i], 22, 2.2)}</i><small>{i + 1:02d}</small><b>{q}</b></li>' for i, q in enumerate(qs)) + '</ol></div></section>'
            f'<section class="ind-cta" data-scope><div class="wrap ind-w"><div class="cta-in one" data-reveal><div><span class="ind-eye">Pilot PoV</span><h2>{d["h2_other"]}</h2>'
            f'<p>{d["other"]}</p>{btns(d["btns"])}</div></div></div></section>')
    ld = schema([('Home', '/'), ('Industries', '/industries')], SITE + '/industries', d['faqs'])
    ld = ld[:-2] + ', ' + json.dumps({'@type': 'ItemList', 'name': 'Yantra24x7 solutions by industry', 'itemListElement': [
        {'@type': 'ListItem', 'position': i + 1, 'name': x['name'], 'url': SITE + '/industries/' + x['slug']} for i, x in enumerate(IND)]}, ensure_ascii=False) + ']}'
    return page('/industries', d['title'], d['desc'], ld, h, body, d['faq_title'], d['faqs'])

if __name__ == '__main__':
    print(build_hub())
    for d in IND: print(build_ind(d))
