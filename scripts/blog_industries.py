# The 10 "Solutions by industry" pages (PDF, 1 Dec 2026) as blog guides in the "Industries" topic.
# Copy stays in scripts/ind_content.py; this file only turns it into blog articles (cat='ind').
import re
from ind_content import HUB, IND, TOOLS

SLUG = {'aerospace': 'aerospace-manufacturing-traceability', 'auto-components': 'auto-component-manufacturing-software',
        'precision-engineering': 'precision-engineering-production-software', 'defense': 'defense-manufacturing-traceability',
        'medical-devices': 'medical-device-manufacturing-software', 'pumps-valves': 'pump-valve-manufacturing-traceability',
        'energy': 'power-equipment-manufacturing-software', 'rotomolding': 'rotomolding-production-software',
        'injection-molding': 'injection-molding-mes', 'hub': 'manufacturing-solutions-by-industry'}
URL = {k: '/resources/' + v for k, v in SLUG.items()}

def fix(t):  # old /industries/* links -> the blog guide
    t = re.sub(r'/industries/([a-z-]+)', lambda m: URL.get(m.group(1), m.group(0)), t)
    return t.replace('href="/industries"', f'href="{URL["hub"]}"')

def tool(t):
    names = [t] if t in TOOLS else t.split(' and ')
    if not all(n in TOOLS for n in names): return t
    return ' and '.join(f'<a href="{TOOLS[n][0]}">{n}</a>' for n in names)

def sentences(p): return [s for s in re.split(r'(?<=[.;])\s+(?=[A-Z])', p) if s]

def body(secs):
    out, extra = [], None
    for s in secs:
        k, h = s[0], s[1]
        if k == 'cta':
            extra = s[3][1:]; continue
        out.append(('h2', h))
        if k == 'map':
            out.append(('table', ['What you need', 'Yantra24x7 tool'], [[n, tool(t)] for n, t in s[2]]))
            if s[3]: out.append(('note', s[3]))
        elif k in ('ticks', 'outcomes'):
            out.append(('ul', s[2]))
        elif k == 'example':
            out.append(('ol', sentences(s[2])))
        elif k == 'quote':
            _, _, lead, q, name, role, _, _ = s
            out.append(('p', lead)); out.append(('note', f'“{q}”<br><b>{name}</b>, {role}'))
        else:
            out.append(('p', s[2]))
    if extra:
        out.append(('p', ' · '.join(f'<a href="{u}">{l} →</a>' for l, u in extra)))
    return [(b[0],) + tuple(fix(x) if isinstance(x, str) else x for x in b[1:]) for b in out]

def arts():
    A = []
    for d in IND:
        A.append(dict(slug=SLUG[d['slug']], cat='ind', title=d['h1b'].rstrip('.'), tag=d['title'], desc=d['desc'], short=d['short'],
                      body=body(d['secs']), faqs=[(q, fix(a)) for q, a in d['faqs']], us=d['slug'] == 'rotomolding',
                      cta=next(s[1] for s in d['secs'] if s[0] == 'cta') + '?', cover=('photo', {}), links=URL[d['slug']], link_t=d['name']))
    h = HUB
    rows = [[f'<a href="{URL[d["slug"]]}">{d["name"]}</a>', d['line']] for d in IND]
    A.insert(0, dict(slug=SLUG['hub'], cat='ind', title='Manufacturing solutions by industry', tag=h['title'], desc=h['desc'], short=h['short'],
                     body=[('h2', h['h2_list']), ('table', ['Industry', 'What Yantra24x7 does first'], rows),
                           ('h2', h['h2_common']), ('p', h['common']), ('h2', h['h2_other']), ('p', h['other']),
                           ('p', '<a href="/products">See all products →</a>')],
                     faqs=h['faqs'], cta='Want to see it on one of your own machines?', cover=('photo', {}), links=URL['hub'], link_t='Industries'))
    for a in A:  # "See it on one of your parts?" reads oddly as a question: keep the PDF heading
        a['cta'] = a['cta'].rstrip('?') if not a['cta'].startswith('Want') else a['cta']
    return A
