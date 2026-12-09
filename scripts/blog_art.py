"""Cover art for blog articles: each cover is a small scene built from real product photos, vector charts and UI cards.
Everything is sized in cqw, so one cover works as the article hero and as a card thumbnail. Styles: public/art.css."""
import hashlib

THEME = {'oee': 't-oee', 'cnc': 't-cnc', 'trace': 't-trace', 'roto': 't-roto', 'health': 't-health', 'data': 't-data', 'buy': 't-buy'}
M = {'cnc': '/img/machines/cnc.webp', 'injection-molding': '/img/machines/injection-molding.webp', 'rotomolding': '/img/machines/rotomolding.webp',
     'press-brake': '/img/machines/press-brake.webp', 'die-casting': '/img/machines/die-casting.webp'}
GW = '/img/gateway-cut.webp?v=5'
TICK = '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'

def card(label, value, kind='or', pos='', cls=''):
    return f'<span class="cv-card k-{kind} {cls}" style="{pos}"><small>{label}</small><b>{value}</b></span>'

def img(src, pos, cls='cv-ph'):
    return f'<img class="{cls}" src="{src}" alt="" loading="lazy" style="{pos}">'

def pill(t, pos='left:5%;top:7%', live=False):
    return f'<span class="cv-pill{" live" if live else ""}" style="{pos}"><i></i>{t}</span>'

def matrix(seed, n=14):
    h = hashlib.sha256(seed.encode()).digest() * 16
    cells = []
    for y in range(n):
        for x in range(n):
            on = x == 0 or y == n - 1 or (y == 0 and x % 2 == 0) or (x == n - 1 and y % 2 == 1) or (0 < x < n - 1 and 0 < y < n - 1 and h[y * n + x] & 1)
            if on: cells.append(f'<rect x="{x}" y="{y}" width="1" height="1"/>')
    return f'<svg class="cv-dm" viewBox="0 0 {n} {n}" shape-rendering="crispEdges">{"".join(cells)}</svg>'

def scene(kind, o, slug):
    if kind == 'donut':
        v = o['v']; c = 2 * 3.1416 * 40
        cards = ''.join(card(l, val, 'or', f'left:63%;top:{14 + k * 25}%', 'w30') for k, (l, val) in enumerate(o['cards']))
        return (f'<span class="cv-ring" style="left:7%;top:12%;width:46%"><svg viewBox="0 0 100 100"><circle class="bg" cx="50" cy="50" r="40"/>'
                f'<circle class="fg" cx="50" cy="50" r="40" stroke-dasharray="{c * v / 100:.1f} {c:.1f}" transform="rotate(-90 50 50)"/></svg>'
                f'<span class="cv-ring-t"><b>{v}%</b><small>{o["k"]}</small></span></span>{cards}'
                f'<span class="cv-formula" style="left:7%;top:84%">A × P × Q</span>')
    if kind == 'photo':
        cards = ''.join(card(*cc, pos=f'left:60%;top:{20 + k * 28}%', cls='w32') for k, cc in enumerate(o['cards']))
        extra = '<span class="cv-stamp" style="left:9%;top:68%">Built 1995</span>' if o.get('old') else ''
        return img(M[o['img']], 'left:4%;top:16%;width:58%', 'cv-ph float') + pill(o['tag'], 'left:5%;top:7%', True) + cards + extra
    if kind == 'protocols':
        chips = [('FANUC', 50, 9), ('MTConnect', 84, 30), ('OPC UA', 82, 74), ('Modbus', 18, 76), ('Euromap', 14, 30)]
        ch = ''.join(f'<span class="cv-chip" style="left:{x}%;top:{y}%">{t}</span>' for t, x, y in chips)
        return ('<span class="cv-orbit" style="left:50%;top:52%;width:62%"></span><span class="cv-orbit o2" style="left:50%;top:52%;width:86%"></span>'
                + img(GW, 'left:31%;top:30%;width:38%', 'cv-ph float') + ch)
    if kind == 'record':
        rows = ''.join(f'<li><i>{TICK}</i><span>{a}</span><b>{b}</b></li>' for a, b in o['rows'])
        return (f'<span class="cv-sheet" style="left:30%;top:9%;width:62%"><span class="cv-sheet-h"><small>Digital birth certificate</small><b>{o["code"]}</b></span><ul>{rows}</ul></span>'
                f'<span class="cv-plate sm" style="left:5%;top:30%;width:28%">{matrix(slug)}<span class="cv-scan"></span></span>')
    if kind == 'dpm':
        return (f'<span class="cv-plate" style="left:9%;top:12%;width:46%">{matrix(slug, 16)}<span class="cv-scan"></span></span>'
                + card('Scanned ID', o['code'], 'ok', 'left:60%;top:22%', 'w32') + card('History', 'Opens in one scan', 'or', 'left:60%;top:52%', 'w32'))
    if kind == 'shield':
        ch = ''.join(f'<li><i>{TICK}</i>{c}</li>' for c in o['checks'])
        plane = ('<svg class="cv-plane" viewBox="0 0 24 24" style="left:8%;top:10%;width:9%"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>' if o.get('plane') else '')
        return (f'<span class="cv-shield" style="left:8%;top:14%;width:34%"><svg viewBox="0 0 100 116"><path d="M50 4 92 20v34c0 30-20 50-42 58C28 104 8 84 8 54V20z"/><path class="ck" d="m30 58 14 14 28-30"/></svg><b>{o["k"]}</b></span>'
                f'<span class="cv-list" style="left:50%;top:14%;width:44%"><small>Audit checklist</small><ul>{ch}</ul></span>' + plane)
    if kind == 'interlock':
        return ('<span class="cv-step ok" style="left:5%;top:20%"><i>1</i>Op 10 · Turned</span><span class="cv-step ok" style="left:5%;top:42%"><i>2</i>Op 20 · Drilled</span>'
                '<span class="cv-step bad" style="left:5%;top:64%"><i>3</i>Op 30 · Inspection skipped</span>'
                '<span class="cv-arrow" style="left:47%;top:46%"></span>'
                '<span class="cv-lock" style="left:60%;top:18%;width:32%"><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><b>Machine locked</b><small>Finish step 3 first</small></span>')
    if kind == 'log':
        rows = [('Waiting for material', 92), ('Setup', 64), ('Tool change', 38), ('Breakdown', 26), ('No plan', 18)]
        r = ''.join(f'<li><span>{t}</span><i style="--w:{w}%"></i><b>{round(w * 1.8)} min</b></li>' for t, w in rows)
        return f'<span class="cv-clip" style="left:8%;top:8%;width:84%"><span class="cv-clip-h"><b>Shift log · week 2</b><small>Minutes lost, by reason</small></span><ul>{r}</ul></span>'
    if kind == 'night':
        return ('<span class="cv-moon" style="left:8%;top:9%;width:13%"></span><span class="cv-stars"></span>'
                + img(M['cnc'], 'left:6%;top:30%;width:52%', 'cv-ph dim')
                + '<span class="cv-notif" style="left:52%;top:22%;width:42%"><i>!</i><span><small>WhatsApp · 02:14</small><b>VMC-04 stopped</b><em>Waiting for material</em></span></span>'
                + card('Night vs day', 'Compared each morning', 'mid', 'left:52%;top:60%', 'w38'))
    if kind == 'curve':
        return ('<span class="cv-chart" style="left:5%;top:10%;width:66%"><svg viewBox="0 0 200 110" preserveAspectRatio="none"><path class="band" d="M0 30H200"/>'
                '<path class="gold" d="M4 100C40 96 60 70 92 40S130 22 140 24 170 60 196 92"/><path class="line" pathLength="1" d="M4 102C40 98 62 74 94 42S128 20 140 22 168 58 196 94"/>'
                '<circle class="pk" cx="140" cy="22" r="4"/></svg><span class="cv-pk" style="left:62%;top:-2%">PIAT</span><small class="cv-leg">— this cycle &nbsp; ··· golden sample</small></span>'
                + img(M[o['img']], 'left:68%;top:38%;width:30%', 'cv-ph float'))
    if kind == 'flame':
        return ('<span class="cv-flame" style="left:9%;top:12%;width:30%"><svg viewBox="0 0 64 80"><path d="M32 4c4 14 18 20 18 40a18 18 0 0 1-36 0c0-10 6-14 8-22 2 6 6 8 8 8-2-10 0-18 2-26z"/><path class="in" d="M32 40c2 6 8 9 8 16a8 8 0 0 1-16 0c0-5 4-7 5-11 1 2 2 3 3 3z"/></svg></span>'
                + '<span class="cv-bars2" style="left:44%;top:16%;width:48%"><small>Gas per good part</small><span><i style="--h:92%"></i><em>Fixed timer</em></span><span><i class="g" style="--h:64%"></i><em>Heat to PIAT</em></span></span>'
                + img(M[o['img']], 'left:4%;top:60%;width:26%', 'cv-ph'))
    if kind == 'bolt':
        return ('<span class="cv-badge" style="left:9%;top:14%;width:30%"><svg viewBox="0 0 24 24"><path d="M13 2 3 14h9l-1 8 10-12h-9z"/></svg></span>'
                + card('Energy per part', '0.31 kWh', 'or', 'left:48%;top:14%', 'w44') + '<span class="cv-mini" style="left:48%;top:48%;width:44%"><small>Idle power by hour</small>'
                + ''.join(f'<i style="--h:{h}%"{" class=r" if h > 60 else ""}></i>' for h in (30, 40, 85, 34, 28, 72, 38, 30)) + '</span>')
    if kind == 'tool':
        return ('<span class="cv-tool" style="left:7%;top:16%;width:40%"><svg viewBox="0 0 120 40"><rect x="2" y="12" width="44" height="16" rx="3" class="sh"/><path class="fl" d="M46 12h70l-8 8 8 8H46z"/><path class="gr" d="M56 12l8 16M70 12l8 16M84 12l8 16M98 12l8 16"/></svg></span>'
                + '<span class="cv-life" style="left:7%;top:60%;width:86%"><small>Tool T101 · life used</small><span><i style="--w:85%"></i></span><b>85% · change planned</b></span>'
                + card('Parts on this tool', '1,020 / 1,200', 'mid', 'left:56%;top:14%', 'w36'))
    if kind == 'pulse':
        return ('<span class="cv-chart" style="left:6%;top:12%;width:88%;height:60%"><svg viewBox="0 0 200 100" preserveAspectRatio="none"><rect class="nb" x="0" y="40" width="200" height="30"/>'
                '<path class="line" pathLength="1" d="M0 58l12-4 12 6 12-5 12 4 12-6 12 5 12-3 12 2 12-8 12-6 12-9 12-6 12-8 12-5 8-6"/></svg><small class="cv-leg">Servo load · normal band</small></span>'
                + card('Warning', 'Drifting since Tue', 'bad', 'left:56%;top:70%', 'w38'))
    if kind == 'gauge':
        v = o['v']; ang = -90 + v * 1.8
        return (f'<span class="cv-gauge" style="left:8%;top:12%;width:50%"><svg viewBox="0 0 100 60"><path class="bg" d="M10 55a40 40 0 0 1 80 0"/><path class="fg" pathLength="100" stroke-dasharray="{v} 100" d="M10 55a40 40 0 0 1 80 0"/>'
                f'<line class="nd" x1="50" y1="55" x2="50" y2="22" transform="rotate({ang} 50 55)"/><circle cx="50" cy="55" r="4"/></svg><b>{v}%</b><small>Spindle load</small></span>'
                + card('This job', 'Normal pattern', 'ok', 'left:62%;top:18%', 'w32') + card('Rising slowly', 'Tool wearing?', 'mid', 'left:62%;top:50%', 'w32'))
    if kind == 'edge':
        return ('<span class="cv-pulse" style="left:50%;top:50%;width:56%"></span><span class="cv-pulse p2" style="left:50%;top:50%;width:56%"></span>'
                + img(GW, 'left:30%;top:28%;width:40%', 'cv-ph float') + pill('Processed on site', 'left:50%;top:8%;transform:translateX(-50%)', True)
                + '<span class="cv-in" style="left:4%;top:30%">Signals in</span><span class="cv-in out" style="left:74%;top:70%">To dashboard</span>')
    if kind == 'cloudlocal':
        return ('<span class="cv-opt" style="left:6%;top:16%;width:38%"><svg viewBox="0 0 24 24"><path d="M7 18h10a4 4 0 0 0 .6-8A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18z"/></svg><b>Cloud</b><small>See it from anywhere</small></span>'
                '<span class="cv-vs" style="left:50%;top:42%">or</span>'
                '<span class="cv-opt b" style="left:56%;top:16%;width:38%"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="6" rx="1.5"/><rect x="4" y="14" width="16" height="6" rx="1.5"/><path d="M8 7h.01M8 17h.01"/></svg><b>Local server</b><small>Data stays in the plant</small></span>'
                + img(GW, 'left:38%;top:68%;width:24%', 'cv-ph'))
    if kind == 'program':
        return ('<span class="cv-file bad" style="left:6%;top:14%;width:40%"><small>USB stick</small><b>O1023_FLANGE<br>REV-A</b><em>Old · blocked</em></span>'
                '<span class="cv-file ok" style="left:50%;top:26%;width:44%"><small>Yantra Vault</small><b>O1023_FLANGE<br>REV-B</b><em>Approved · sent</em></span>'
                '<span class="cv-code" style="left:6%;top:66%;width:88%">N10 G90 G54 · N20 T01 M06 · N30 S2400 M03 · N40 G81 X10 Y10 Z-5</span>')
    if kind == 'versus':
        return ('<span class="cv-big" style="left:6%;top:16%;width:36%"><small>Euromap</small><b>63</b><em>Files · older</em></span><span class="cv-vs big" style="left:50%;top:42%">VS</span>'
                '<span class="cv-big b" style="left:58%;top:16%;width:36%"><small>Euromap</small><b>77</b><em>Live · OPC UA</em></span>'
                + img(M['injection-molding'], 'left:30%;top:66%;width:40%', 'cv-ph'))
    if kind == 'cost':
        coins = ''.join(f'<i style="bottom:{k * 9}%"></i>' for k in range(6))
        return (f'<span class="cv-coins" style="left:10%;top:14%;width:26%">{coins}<b>₹</b></span>'
                '<span class="cv-list" style="left:44%;top:12%;width:50%"><small>3-year total cost</small><ul>'
                + ''.join(f'<li><i>{TICK}</i>{t}</li>' for t in ('Machines connected', 'Sensors for old machines', 'Installation & training', 'Support & yearly fees')) + '</ul></span>')
    if kind == 'checklist':
        qs = ('Old machines?', 'Your brands?', 'Live screen?', 'Who gets alerts?', 'Where is data?')
        return ('<span class="cv-list wide" style="left:6%;top:10%;width:58%"><small>10 questions to ask</small><ul>'
                + ''.join(f'<li><i>{TICK}</i>{q}</li>' for q in qs) + '<li class="more">+ 5 more</li></ul></span>'
                '<span class="cv-mag" style="left:64%;top:22%;width:30%"><svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg></span>')
    if kind == 'network':
        nodes = [('cnc', 4, 10, 30), ('injection-molding', 66, 8, 32), ('press-brake', 6, 62, 26), ('die-casting', 70, 64, 26)]
        lines = '<svg class="cv-net" viewBox="0 0 100 62" preserveAspectRatio="none"><path d="M20 18 50 33M80 16 50 33M18 48 50 33M84 50 50 33"/></svg>'
        return lines + ''.join(img(M[n], f'left:{x}%;top:{y}%;width:{w}%', 'cv-ph') for n, x, y, w in nodes) + img(GW, 'left:36%;top:32%;width:28%', 'cv-ph float') + pill('One screen', 'left:50%;top:6%;transform:translateX(-50%)', True)
    if kind == 'dash':
        return ('<span class="cv-browser" style="left:6%;top:12%;width:64%"><span class="dots"><i></i><i></i><i></i></span><img src="/img/products/production.webp" alt="" loading="lazy"></span>'
                + card('OEE today', '73%', 'or', 'left:62%;top:52%', 'w32') + pill('Sample data', 'left:66%;top:14%'))
    raise ValueError(kind)

def cover(slug, cat, spec, cls=''):
    kind, o = spec
    return f'<div class="cv {THEME[cat]} cvk-{kind} {cls}" aria-hidden="true"><span class="cv-glow"></span>{scene(kind, o, slug)}</div>'
