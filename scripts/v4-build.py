"""Builds the new content-v4 pages from scripts/v4_content.py.
Uses public/resources/what-is-oee.html as the shell (header, menu, closing band, footer, scripts), so every new page
matches the rest of the site. Run again after editing the copy:  python scripts/v4-build.py"""
import html, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v4_content import PAGES

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, 'public')
SITE = 'https://www.yantra24x7.com'
shell = open(os.path.join(PUB, 'resources', 'what-is-oee.html'), encoding='utf8').read()

HEAD_LINKS = shell[shell.index('<link rel="icon"'):shell.index('<script type="application/ld+json">')]
HEAD_TAIL = re.sub(r'<link rel="stylesheet" href="/pages\.css[^"]*">\s*', '',shell[shell.index('</script>', shell.index('<script type="application/ld+json">')) + 9:shell.index('</head>')])
TOP = shell[shell.index('<body>'):shell.index('<main')]
TAIL = shell[shell.index('<section class="cbn"'):]
TAIL = TAIL.replace('<p class="cbn-k" data-reveal>Resources</p>', '<p class="cbn-k" data-reveal>Next step</p>')

LOGOS = [('airlock', 'Airlock'), ('alphadrives', 'Bezares and Alpha Drives'), ('asian', 'Asian Wire Project'), ('besten', 'Besten'), ('bhel', 'BHEL'),
         ('biotek', 'Biotek'), ('donracks', 'Donracks'), ('elgi', 'ELGi'), ('elog', 'Ability Engineering'), ('eltec', 'Eltec'), ('emerald', 'Emerald'),
         ('gedeeweiler', 'Gedee Weiler'), ('gplast', 'G Plast'), ('imate', 'iMate'), ('jsautocast', 'JS Auto Cast'), ('lpt', 'LPT'), ('ncmg', 'NCMG'),
         ('pennaero', 'PMI Penn Aero'), ('rabwin', 'Rabwin'), ('rij', 'RIJ Engineering'), ('sawera', 'Sawera'), ('surin', 'Surin'),
         ('tralonel', 'Tralonel'), ('yamaha', 'Yamaha')]
ARROW = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'

def esc(t): return html.escape(t, quote=True)
def strip(t): return re.sub(r'<[^>]+>', '', t)

def btns(items, cls='pg-btns'):
    out = []
    for i, (label, href) in enumerate(items):
        c = 'btn btn-primary' if i == 0 else 'btn btn-line'
        out.append(f'<a class="{c}" href="{href}">{label}{" " + ARROW if i == 0 else ""}</a>')
    return f'<div class="{cls}">' + ''.join(out) + '</div>'

def form():
    chip = lambda name, vals, multi=False: ''.join(
        f'<label class="pf-chip"><input type="{"checkbox" if multi else "radio"}" name="{name}" value="{v}"><span>{v}</span></label>' for v in vals)
    return f'''<section class="pf" id="book" aria-labelledby="pf-t"><h2 id="pf-t">Book your Pilot PoV</h2>
<p class="pf-sub">It takes about a minute. Fields marked * are required.</p>
<form class="pf-form" id="pilotForm" novalidate>
<div class="pf-row"><label>Full name *<input name="name" required minlength="2" maxlength="80" autocomplete="name"></label><label>Work email *<input name="email" type="email" required autocomplete="email"></label></div>
<div class="pf-row"><label>Phone number *<input name="phone" type="tel" required minlength="5" maxlength="30" autocomplete="tel" placeholder="+91 or +1"></label><label>Company name<input name="company" maxlength="120" autocomplete="organization"></label></div>
<div class="pf-row"><label>City<input name="city" maxlength="60" autocomplete="address-level2"></label><span></span></div>
<fieldset><legend>How many machines?</legend><div class="pf-chips">{chip("machineCount", ["1-4", "5-20", "21-50", "50+"])}</div></fieldset>
<fieldset><legend>Which machine types?</legend><div class="pf-chips">{chip("mt", ["CNC / VMC", "Injection molding", "Rotomolding", "Press brake", "Die casting", "Welding / robots", "Other"], True)}</div></fieldset>
<fieldset><legend>What do you want to fix first?</legend><div class="pf-chips">{chip("fixFirst", ["Idle machines", "Breakdowns", "Quality and traceability", "Paperwork", "Energy cost", "Not sure yet"])}</div></fieldset>
<button class="btn btn-primary pf-send" type="submit">Book my Pilot PoV {ARROW}</button>
<p class="pf-note">We reply within one working day · No obligation</p>
<p class="pf-msg" role="status" aria-live="polite"></p>
</form>
<div class="pf-ok" hidden><b>Thank you.</b><p>We will call you within one working day to plan your Pilot PoV. A confirmation email is on its way.</p></div>
</section>'''

def flow():
    return ('<figure class="pg-flow" aria-label="Machines, then the Edge AI Accelerator, then your phone, computer and shop-floor TV">'
            '<span class="pg-fl"><img src="/img/machines/cnc.webp" alt="" width="1000" height="640" loading="lazy"><b>Your machines</b><small>old or new, any brand</small></span><i aria-hidden="true"></i>'
            '<span class="pg-fl pg-fl-box"><img src="/img/gateway-cut.webp?v=5" alt="" width="1272" height="856" loading="lazy"><b>Edge AI Accelerator</b><small>reads and processes at your factory</small></span><i aria-hidden="true"></i>'
            '<span class="pg-fl"><span class="pg-scr" aria-hidden="true">📱 💻 📺</span><b>Your dashboard</b><small>phone, computer, shop-floor TV</small></span></figure>')

def block(b):
    t = b[0]
    if t == 'h2': return f'<h2>{b[1]}</h2>'
    if t == 'h3': return f'<h3>{b[1]}</h3>'
    if t == 'p': return f'<p>{b[1]}</p>'
    if t == 'note': return f'<p class="pg-note">{b[1]}</p>'
    if t == 'ul': return '<ul>' + ''.join(f'<li>{x}</li>' for x in b[1]) + '</ul>'
    if t == 'ol': return '<ol>' + ''.join(f'<li>{x}</li>' for x in b[1]) + '</ol>'
    if t == 'eq': return f'<div class="rs-eq">{b[1]}</div>'
    if t == 'btns': return btns(b[1])
    if t == 'table':
        return ('<div class="pg-tw"><table class="pg-t"><thead><tr>' + ''.join(f'<th scope="col">{h}</th>' for h in b[1]) + '</tr></thead><tbody>' +
                ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in b[2]) + '</tbody></table></div>')
    if t == 'quote': return f'<blockquote class="pg-q"><p>{b[1]}</p><cite>{b[2]}</cite></blockquote>'
    if t == 'story':
        return (f'<article class="pg-story"><span class="pg-story-n" aria-hidden="true">{b[3]}</span><div><small>{b[2]}</small><h3>{b[1]}</h3>'
                f'<p><b class="pg-big">{b[3]}</b> {b[4]}</p><cite>{b[5]}</cite></div></article>')
    if t == 'logos':
        return '<ul class="pg-logos">' + ''.join(f'<li><img src="/img/clients/{f}.webp{"?v=2" if f == "gedeeweiler" else ""}" alt="{n}" loading="lazy" width="640" height="160"></li>' for f, n in LOGOS) + '</ul>'
    if t == 'form': return form()
    if t == 'flow': return flow()
    raise ValueError(t)

def schema(p, url):
    crumbs = [('Home', '/')] + [(n, u or '/' + p['path']) for n, u in p['crumbs']]
    g = [{'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': SITE + (u if u.startswith('/') else '/' + u)} for i, (n, u) in enumerate(crumbs)]}]
    if p.get('faqs'):
        g.append({'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': strip(a)}} for q, a in p['faqs']]})
    org = {'@type': 'Organization', '@id': SITE + '/#org', 'name': 'Yantra24x7', 'legalName': 'Profimax Digiconnect Private Limited', 'url': SITE + '/',
           'logo': SITE + '/img/logo.png', 'email': 'sales@yantra24x7.com', 'telephone': '+91 95009 10403',
           'address': [{'@type': 'PostalAddress', 'streetAddress': '56-C Bharathi Park, 2nd Cross Road, Saibaba Colony', 'addressLocality': 'Coimbatore', 'addressRegion': 'Tamil Nadu', 'postalCode': '641011', 'addressCountry': 'IN'},
                       {'@type': 'PostalAddress', 'streetAddress': '31700 West Thirteen Mile Road, Suite 205', 'addressLocality': 'Farmington Hills', 'addressRegion': 'MI', 'postalCode': '48334', 'addressCountry': 'US'}]}
    for s in p.get('schema', []):
        if s == 'AboutPage': g.append({'@type': 'AboutPage', 'url': url, 'name': p['title'], 'about': {'@id': SITE + '/#org'}})
        if s == 'Organization': g.append(org)
        if s == 'Service':
            g.append({'@type': 'Service', 'name': 'Pilot Proof-of-Value (PoV)' if p['path'] == 'pilot-pov' else strip(p['h1b']).rstrip('.'), 'provider': {'@type': 'Organization', 'name': 'Yantra24x7'},
                      'areaServed': ['India', 'United States'], 'description': strip(p['lead'])})
        if s == 'Product':
            g.append({'@type': 'Product', 'name': 'Yantra Connect Edge AI Accelerator', 'brand': {'@type': 'Brand', 'name': 'Yantra24x7'},
                      'manufacturer': {'@type': 'Organization', 'name': 'Profimax Digiconnect Private Limited'}, 'category': 'Industrial IoT gateway',
                      'description': strip(p['lead']), 'image': SITE + '/img/gateway.png'})
        if s == 'SoftwareApplication':
            g.append({'@type': 'SoftwareApplication', 'name': p.get('app', 'Yantra24x7'), 'applicationCategory': 'BusinessApplication', 'operatingSystem': 'Web',
                      'brand': {'@type': 'Brand', 'name': 'Yantra24x7'}, 'description': strip(p['desc'])})
        if s == 'RotoProducts':
            for n, d in (('RotoSight', 'IoT monitoring for rotomolding plants: every arm, every cycle, gas, rejects and cost per part.'),
                         ('PiatIQ', 'Wireless logger that records the air temperature inside a rotomolding mold, including the peak (PIAT).')):
                g.append({'@type': 'Product', 'name': n, 'brand': {'@type': 'Brand', 'name': 'Yantra24x7'}, 'description': d})
    return json.dumps({'@context': 'https://schema.org', '@graph': g}, ensure_ascii=False)


ICON_PATHS = [
  (('alert', 'warning', 'alarm', 'whatsapp', 'told', 'tell', 'warn', 'breaks', 'breakdown', 'stop'), '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>'),
  (('energy', 'power', 'kwh', 'electric'), '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"/>'),
  (('temperature', 'heat', 'piat', 'oven', 'cool', 'hot'), '<path d="M14 14.8V4a2 2 0 1 0-4 0v10.8a4 4 0 1 0 4 0Z"/><path d="M12 9v6"/>'),
  (('tool',), '<path d="M14.7 6.3a4 4 0 0 0 5.3 5.3L11 20.6a2.1 2.1 0 0 1-3-3L17 8.6"/><path d="M14.7 6.3 17 4l3 3-2.3 2.3"/>'),
  (('audit', 'iatf', 'as9100', 'iso', 'record', 'trace', 'batch', 'quality', 'defect', 'certif', 'reject', 'complaint', 'interlock', 'poka', 'mistake', 'zero'), '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>'),
  (('program', 'paper', 'instruction', 'drawing', 'report', 'document', 'g-code', 'version', 'file'), '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>'),
  (('cost', 'price', 'saving', 'gas', 'money', 'margin', 'pay', 'value'), '<circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .8-3 2s1.3 1.7 3 2 3 .8 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5M12 6v2M12 16v2"/>'),
  (('time', 'shift', 'setup', 'week', 'minute', 'hour', 'cycle', 'schedule', 'delivery', 'long'), '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
  (('operator', 'supervisor', 'team', 'people', 'person', 'manager', 'owner', 'customer', 'engineer', 'staff', 'skilled', 'plant head', 'who'), '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>'),
  (('connect', 'signal', 'network', 'data', 'fanuc', 'mtconnect', 'opc', 'modbus', 'euromap', 'sensor', 'box', 'edge', 'integrat', 'port'), '<path d="M5 12.5a10 10 0 0 1 14 0"/><path d="M8.5 16a5 5 0 0 1 7 0"/><path d="M2 9a14 14 0 0 1 20 0"/><circle cx="12" cy="19.5" r="1"/>'),
  (('oee', 'output', 'production', 'parts', 'score', 'target', 'measure', 'live', 'dashboard', 'see', 'show', 'count'), '<path d="M3 3v18h18"/><path d="M7 16v-5M12 16V8M17 16v-9"/>'),
  (('machine', 'cnc', 'vmc', 'lathe', 'press', 'molding', 'mold', 'casting', 'robot', 'weld', 'old', 'brand', 'spindle', 'servo'), '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>'),
]
DEFAULT_ICON = '<path d="m5 12.5 4.5 4.5L19 7.5"/>'
def icon(text):
    t = re.sub(r'<[^>]+>', ' ', text).lower()
    for keys, d in ICON_PATHS:
        if any(k in t for k in keys): return f'<i class="pv-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{d}</svg></i>'
    return f'<i class="pv-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">{DEFAULT_ICON}</svg></i>'

POOL = [('/img/solution/cnc.webp', 500, 500, True), ('/img/gateway-cut.webp?v=5', 1272, 856, False), ('/img/solution/imm.webp', 500, 500, True),
        ('/img/products/production.webp', 670, 364, False), ('/img/solution/robot.webp', 500, 500, True), ('/img/solution/legacy.webp', 500, 500, True),
        ('/img/products/traceability.webp', 670, 365, False), ('/img/machines/rotomolding.webp', 1000, 640, False), ('/img/solution/welding.webp', 500, 500, True)]
SPLIT_CHIPS = ['Live on your phone', 'Nothing replaced', 'Old machines too', 'Alerts on WhatsApp', 'Every part on record', 'Made in India']
CUR = {'path': '', 'hero': ''}

TOPIC_IMG = [
  (('connect', 'control', 'integrat', 'signal', 'gateway', 'box', 'install', 'set up', 'network'), ('/img/gateway-cut.webp?v=5', 1272, 856, False, 'Reads every machine')),
  (('trace', 'audit', 'record', 'batch', 'certif', 'birth', 'iatf', 'as9100', 'iso'), ('/img/products/traceability.webp', 670, 365, False, 'Every part on record')),
  (('rotomold', 'piat', 'mold temperature', 'arm'), ('/img/machines/rotomolding.webp', 1000, 640, False, 'Every arm, every cycle')),
  (('injection', 'shot', 'medical'), ('/img/solution/imm.webp', 500, 500, True, 'Every shot counted')),
  (('old', 'legacy', 'lathe', 'precision', 'job shop'), ('/img/solution/legacy.webp', 500, 500, True, 'Old machines too')),
  (('robot', 'auto', 'line', 'supplier'), ('/img/solution/robot.webp', 500, 500, True, 'Any brand, one screen')),
  (('weld', 'pump', 'valve', 'casting'), ('/img/solution/welding.webp', 500, 500, True, 'Any age, any brand')),
  (('oee', 'report', 'dashboard', 'see', 'show', 'downtime', 'production', 'answer', 'shift', 'energy', 'tool', 'warning', 'health', 'problem', 'pressure', 'lose'), ('/img/products/production.webp', 670, 364, False, 'Live on your phone')),
  (('cnc', 'vmc', 'machine', 'program', 'spindle'), ('/img/solution/cnc.webp', 500, 500, True, 'Live status')),
]
def split_vis(k, heading=''):
    t = re.sub(r'<[^>]+>', ' ', heading + ' ' + CUR['path']).lower()
    used = CUR.setdefault('used', set())
    ok = lambda img: img[0] != CUR['hero'] and img[0] not in used
    pick = next((img for keys, img in TOPIC_IMG if any(re.search(r'\b' + re.escape(x), t) for x in keys) and ok(img)), None)
    if pick is None:
        pick = next((img for _, img in [TOPIC_IMG[0], TOPIC_IMG[-2], TOPIC_IMG[-1]] + TOPIC_IMG if ok(img)), TOPIC_IMG[0][1])
    used.add(pick[0])
    src, w, hh, photo, chip = pick
    return (f'<figure class="pv-svis{" pv-photo" if photo else ""}" data-reveal style="--rd:.1s"><span class="pv-glow" aria-hidden="true"></span>'
            f'<span class="pv-card"><img src="{src}" alt="" width="{w}" height="{hh}" loading="lazy"></span><span class="pv-chip c1" aria-hidden="true"><i></i>{chip}</span></figure>')

STATS = ('<section class="pv-stats" data-scope><div class="wrap"><ul data-reveal>'
         '<li><b><span data-to="150">150</span>+</b><small>manufacturers trust Yantra24x7</small></li>'
         '<li><b><span data-to="12">12</span></b><small>trade shows since 2017</small></li>'
         '<li><b>~<span data-to="1">1</span> week</b><small>from Pilot PoV to live dashboards</small></li>'
         '<li><b><span data-to="0">0</span></b><small>machines replaced</small></li></ul></div></section>')

VIS = {
  'pilot-pov': ('/img/solution/legacy.webp', 'An older lathe on a factory floor, the kind of machine a Pilot PoV can check', 500, 500),
  'products/oee-software': ('/img/products/production.webp', 'Yantra Pulse OEE dashboard with sample data', 670, 364),
  'products/production-monitoring': ('/img/products/production.webp', 'Yantra Pulse production monitoring dashboard with sample data', 670, 364),
  'products/machine-health': ('/img/solution/cnc.webp', 'CNC machine whose health signals Yantra Pulse watches', 500, 500),
  'products/energy-monitoring': ('/img/solution/imm.webp', 'Injection molding machine with its energy use measured per part', 500, 500),
  'products/tool-life': ('/img/solution/cnc.webp', 'CNC machine with tool life tracked by Yantra Pulse', 500, 500),
  'products/part-traceability': ('/img/products/traceability.webp', 'Yantra TraceGuard part traceability report with sample data', 670, 365),
  'products/yantra-vault': ('/img/solution/cnc.webp', 'CNC machine receiving an approved program from Yantra Vault', 500, 500),
  'machines/cnc': ('/img/solution/cnc.webp', 'CNC machine connected to the Yantra Connect Edge AI Accelerator', 500, 500),
  'machines/injection-molding': ('/img/solution/imm.webp', 'Injection molding machine connected to the Yantra Connect Edge AI Accelerator', 500, 500),
  'industries/auto-components': ('/img/solution/robot.webp', 'Robot cell at an auto component plant', 500, 500),
  'industries/aerospace': ('/img/solution/cnc.webp', 'CNC machine making high-value aerospace parts', 500, 500),
  'industries/medical-devices': ('/img/solution/imm.webp', 'Molding machine making medical device parts', 500, 500),
  'industries/precision-engineering': ('/img/solution/legacy.webp', 'Lathe at a precision engineering job shop', 500, 500),
  'industries/pumps-valves': ('/img/solution/welding.webp', 'Welding at a pump and valve plant', 500, 500),
  'compliance/iatf-16949-traceability': ('/img/products/traceability.webp', 'Part traceability report with sample data', 670, 365),
  'compliance/as9100-traceability': ('/img/products/traceability.webp', 'Part traceability report with sample data', 670, 365),
  'compliance/iso-13485-traceability': ('/img/products/traceability.webp', 'Batch traceability report with sample data', 670, 365),
}
CHIPS = {'products': ('Live · sample data', 'No paper sheets'), 'machines': ('Live status', 'Nothing replaced'),
         'industries': ('Every part on record', 'Old machines too'), 'compliance': ('Records from the machine', 'Audit-ready records'),
         'pilot-pov': ('30-minute call', 'No obligation'), 'about': ('Coimbatore · Michigan', '150+ manufacturers'),
         'customer-stories': ('Approved results only', '150+ manufacturers'), 'rotomolding': ('Every arm, every cycle', 'US support')}

def sections(blocks):
    secs, cur = [], None
    for b in blocks:
        if b[0] == 'h2':
            cur = {'h': b[1], 'items': []}; secs.append(cur)
        else:
            if cur is None:
                cur = {'h': None, 'items': []}; secs.append(cur)
            cur['items'].append(b)
    return secs

def split(li):
    m = re.match(r'\s*<b>(.*?)</b>\s*(.*)', li, re.S)
    if not m: return (None, li)
    rest = m.group(2)
    if rest[:1].islower(): rest = rest[0].upper() + rest[1:]
    return (m.group(1).rstrip(':.'), rest)

def cols(n): return 3 if n in (3, 5, 6, 9) or n > 6 else 2 if n in (2, 4) else 1

TICK = '<i class="pv-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></i>'

def render_items(items):
    out, i, first = [], 0, True
    while i < len(items):
        b = items[i]
        if b[0] == 'h3':
            cards = []
            while i < len(items) and items[i][0] == 'h3':
                t = items[i][1]; body = ''
                if i + 1 < len(items) and items[i + 1][0] == 'p':
                    body = items[i + 1][1]; i += 2
                else:
                    i += 1
                cards.append((t, body))
            out.append(f'<div class="pv-cards c{cols(len(cards))}" data-reveal>' + ''.join(f'<article class="pv-card2"><span class="pv-ct">{icon(t + " " + bd)}<span class="pv-n">{k + 1:02d}</span></span><h3>{t}</h3>' + (f'<p>{bd}</p>' if bd else '') + '</article>' for k, (t, bd) in enumerate(cards)) + '</div>')
            first = False
            continue
        if b[0] == 'ul':
            cards = [split(x) for x in b[1]]
            out.append(f'<ul class="pv-list c{cols(len(cards))}" data-reveal>' + ''.join(f'<li>{icon((t or "") + " " + x)}<span>' + (f'<b>{t}</b> ' if t else '') + f'{x}</span></li>' for t, x in cards) + '</ul>')
        elif b[0] == 'ol':
            st = [split(x) for x in b[1]]
            n = len(st); c = 3 if n in (3, 6) else 4 if n in (4, 8) else 2 if n == 2 else 3
            out.append(f'<ol class="pv-steps s{c}" data-reveal>' + ''.join(f'<li><span class="pv-sn">{k + 1}</span>' + (f'<h3>{t}</h3>' if t else '') + f'<p>{x}</p></li>' for k, (t, x) in enumerate(st)) + '</ol>')
        elif b[0] == 'p' and first:
            out.append(f'<p class="pv-intro" data-reveal style="--rd:.08s">{b[1]}</p>')
        else:
            out.append(block(b))
        first = False
        i += 1
    return ''.join(out)

def render_sec(sec, k):
    alt = ' pv-alt' if k % 2 else ''
    kinds = [b[0] for b in sec['items']]
    body_kinds = [x for x in kinds if x != 'p']
    n_items = sum(len(b[1]) for b in sec['items'] if b[0] in ('ul', 'ol')) + kinds.count('h3')
    can_split = sec['h'] and body_kinds and set(body_kinds) <= {'ul', 'h3', 'ol'} and 2 <= n_items <= 5 and kinds.count('p') <= 2 and k % 2 == 1
    stats = STATS if k == 1 else ''
    if can_split:
        items = render_items(sec['items']).replace(' c2"', ' c1"').replace(' c3"', ' c1"').replace(' s3"', ' s1"').replace(' s4"', ' s1"').replace(' s2"', ' s1"')
        side = 'pv-split-r' if (k // 2) % 2 else ''
        return (stats + f'<section class="pv-sec{alt}" data-scope><div class="wrap pv-w pv-split {side}"><div class="pv-sp-txt"><div class="pv-sh pv-sh-l"><span class="pv-k" data-reveal>{k + 1:02d}</span>'
                f'<h2 data-reveal style="--rd:.04s">{sec["h"]}</h2></div>{items}</div>{split_vis(k, sec["h"])}</div></section>')
    head = f'<div class="pv-sh"><span class="pv-k" data-reveal>{k + 1:02d}</span><h2 data-reveal style="--rd:.04s">{sec["h"]}</h2></div>' if sec['h'] else ''
    return stats + f'<section class="pv-sec{alt}" data-scope><div class="wrap pv-w">{head}{render_items(sec["items"])}</div></section>'

def build(p):
    url = SITE + '/' + p['path']
    title, desc = esc(p['title']), esc(p['desc'])
    head = f'''<!doctype html>
<html lang="en">
<head>
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-EF9GETJW30"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){{dataLayer.push(arguments);}}
  gtag('js', new Date());

  gtag('config', 'G-EF9GETJW30');
</script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Yantra24x7">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}/img/gateway.png">
<meta name="twitter:card" content="summary_large_image">
{HEAD_LINKS}<script type="application/ld+json">{schema(p, url)}</script>{HEAD_TAIL}<link rel="stylesheet" href="/pages.css?v=8"><link rel="stylesheet" href="/pages2.css?v=2">
</head>
'''
    crumbs = '<a href="/">Home</a>' + ''.join(f'<span>/</span>' + (f'<a href="{u}">{n}</a>' if u else f'<span aria-current="page">{n}</span>') for n, u in p['crumbs'])
    vis = VIS.get(p['path']) or p.get('img') or ('/img/gateway-cut.webp?v=5', 'Yantra Connect Edge AI Accelerator', 1272, 856)
    CUR['path'] = p['path']; CUR['hero'] = vis[0]; CUR['used'] = set()
    photo = vis[0].startswith('/img/solution/')
    chips = CHIPS.get(p['path'].split('/')[0], ('Live on your phone', 'Old machines too'))
    hero = f"""<section class="pv-hero" data-scope><div class="pv-grid" aria-hidden="true"></div><div class="wrap pv-hw"><div class="pv-hc">
  <nav class="pv-crumb" aria-label="Breadcrumb">{crumbs}</nav>
  <span class="pv-eye" data-reveal><i></i>{p['eyebrow']}</span>
  <h1 data-reveal style="--rd:.05s"><span class="h1-slogan">{p['h1a']}</span> <span class="h1-keyword">{p['h1b']}</span></h1>
  <p class="pv-lead" data-reveal style="--rd:.1s">{p['lead']}</p>
  <div data-reveal style="--rd:.14s">{btns(p['btns'])}</div>
</div><figure class="pv-vis{' pv-photo' if photo else ''}" data-reveal style="--rd:.12s"><span class="pv-glow" aria-hidden="true"></span><span class="pv-card"><img src="{vis[0]}" alt="{esc(vis[1])}" width="{vis[2]}" height="{vis[3]}" fetchpriority="high"></span>
  <span class="pv-chip c1" aria-hidden="true"><i></i>{chips[0]}</span><span class="pv-chip c2" aria-hidden="true"><b>✓</b>{chips[1]}</span><span class="pv-mini" aria-hidden="true"><small>Output today</small><span class="pv-bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span></span><span class="pv-ring r1" aria-hidden="true"></span><span class="pv-ring r2" aria-hidden="true"></span></figure></div></section>
<div class="pv-trust" aria-label="Why trust Yantra24x7"><div class="wrap"><ul><li><b>Patented</b> technology</li><li><b>FANUC</b> Integrator</li><li><b>NASSCOM</b> DeepTech Club I4.0</li><li><b>150+</b> manufacturers</li><li>Made in <b>India</b></li></ul></div></div>"""
    secs = sections(p['blocks'])
    body = ''.join(render_sec(sec, k) for k, sec in enumerate(secs))
    if p.get('cta'):
        body += f'<section class="pv-sec pv-cta" data-scope><div class="wrap pv-w"><div class="pv-cta-in" data-reveal><h2>{p["cta"][0]}</h2><p>{p["cta"][1]}</p>' + btns([BOOKP(p), ('Try the ROI calculator', '/roi-calculator')]) + '</div></div></section>'
    art_html = body
    faq = ''
    if p.get('faqs'):
        items = ''.join(f'<details{" open" if i == 0 else ""}><summary>{q}</summary><p>{a}</p></details>' for i, (q, a) in enumerate(p['faqs']))
        faq = (f'<section class="faq-sec" id="faq" aria-labelledby="faq-t" data-scope><div class="wrap faq-w"><div class="faq-l"><span class="eyebrow" data-reveal>Questions</span>'
               f'<h2 id="faq-t" class="words" data-words>{p["faq_title"]}</h2><p data-reveal style="--rd:.12s">Short answers for plant managers.</p></div>'
               f'<div class="faq-r" data-reveal style="--rd:.1s">{items}</div></div></section>')
    tail = TAIL
    if p['path'] == 'pilot-pov':
        tail = tail.replace('href="/pilot-pov"', 'href="#book"').replace('</body>', '<script src="/pilot.js?v=1" defer></script>\n</body>')
    tail = tail.replace('</body>', '<script src="/pages.js?v=1" defer></script>\n</body>') if 'pages.js' not in tail else tail
    out = head + TOP.replace('href="/pilot-pov"', 'href="#book"' if p['path'] == 'pilot-pov' else 'href="/pilot-pov"') + '<main class="pv">\n' + hero + '\n' + art_html + '\n' + faq + '\n' + tail
    path = os.path.join(PUB, *p['path'].split('/')) + '.html'
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'w', encoding='utf8').write(out)
    return '/' + p['path']

def BOOKP(p): return ('Book a Pilot PoV', '#book' if p['path'] == 'pilot-pov' else '/pilot-pov')

if __name__ == '__main__':
    built = [build(p) for p in PAGES]
    print(len(built), 'pages'); print('\n'.join(built))
