"""Branded blog thumbnail template (style like modern tech-course thumbnails, in Yantra24x7 colours).
Bold gradient background (orange or navy), headline with one highlighted keyword, a tilted photo card with a white
border, rings, dot grid, small icon badges and the Yantra24x7 logo. Every card uses the same grid and type sizes."""
import os, math
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import numpy as np

W, H = 1600, 1000
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FB = r'C:\Windows\Fonts\segoeuib.ttf'; FR = r'C:\Windows\Fonts\segoeui.ttf'
LOGO = os.path.join(R, 'public', 'img', 'logo-light.png')

ORANGE = dict(a=(255, 163, 72), b=(229, 98, 10), text=(255, 255, 255), key=(18, 33, 47), pill=(255, 255, 255, 46), pilltxt=(255, 255, 255), dots=(255, 255, 255, 70), ring=(255, 255, 255, 70))
NAVY = dict(a=(33, 52, 70), b=(18, 28, 40), text=(255, 255, 255), key=(255, 157, 61), pill=(247, 134, 30, 60), pilltxt=(255, 196, 140), dots=(255, 255, 255, 40), ring=(247, 134, 30, 80))

# headline with *keyword*, topic label, theme, icon
SPEC = {
  'how-to-calculate-oee': ('How to calculate *OEE*', 'OEE', ORANGE, 'chart'),
  'what-is-oee': ('What is *OEE*? A guide for plant managers', 'OEE', NAVY, 'chart'),
  'what-is-machine-downtime': ('The real *cost* of machine downtime', 'Downtime', ORANGE, 'clock'),
  'downtime-tracking-shift-log': ('Start a *shift log* today', 'Downtime', NAVY, 'clock'),
  'monitor-old-cnc-machine': ('Monitor a *20-year-old* CNC machine', 'Machines', NAVY, 'gear'),
  'why-cnc-machines-idle-night-shift': ('6 reasons machines idle at *night*', 'Machines', NAVY, 'moon'),
  'why-cnc-machines-sit-idle': ('Why CNC machines sit *idle*', 'Machines', ORANGE, 'gear'),
  'stop-wrong-cnc-program': ('Stop the *wrong* CNC program', 'Machines', ORANGE, 'shield'),
  'how-to-monitor-injection-molding-machines': ('Monitor *injection molding* machines', 'Machines', NAVY, 'gear'),
  'what-is-part-traceability': ('What is part *traceability*?', 'Traceability', ORANGE, 'shield'),
  'what-is-dpm-code': ('What is a *DPM code*?', 'Traceability', NAVY, 'qr'),
  'iatf-16949-traceability-explained': ('*IATF 16949* traceability, explained', 'Audits', NAVY, 'shield'),
  'poka-yoke-examples-machining': ('*5 poka-yoke* examples in machining', 'Quality', ORANGE, 'shield'),
  'as9100-part-records': ('*AS9100* part records', 'Audits', ORANGE, 'shield'),
  'what-is-piat-rotomolding': ('What is *PIAT* in rotomolding?', 'Rotomolding', ORANGE, 'temp'),
  'rotomolding-oven-gas-cost': ('Cut oven *gas cost* per part', 'Rotomolding', NAVY, 'flame'),
  'rotomolding-cycle-control': ('Rotomolding *cycle control*', 'Rotomolding', NAVY, 'temp'),
  'energy-cost-per-part': ('*Energy cost* per part', 'Energy', ORANGE, 'bolt'),
  'cnc-tool-life-explained': ('When to change a *CNC tool*', 'Maintenance', NAVY, 'gear'),
  'what-is-predictive-maintenance': ('What is *predictive* maintenance?', 'Maintenance', ORANGE, 'pulse'),
  'cnc-spindle-load-explained': ('*Spindle load*, explained', 'Maintenance', ORANGE, 'pulse'),
  'fanuc-mtconnect-opc-ua-explained': ('*FANUC*, MTConnect or OPC UA?', 'Connectivity', NAVY, 'wifi'),
  'what-is-edge-ai-accelerator': ('What is an *Edge AI* accelerator?', 'Connectivity', ORANGE, 'wifi'),
  'cloud-or-local-server-factory-data': ('*Cloud* or local server?', 'Data', NAVY, 'cloud'),
  'euromap-63-vs-77': ('*Euromap* 63 vs 77', 'Connectivity', ORANGE, 'wifi'),
  'what-is-industrial-iot': ('What is *Industrial IoT*?', 'Industrial IoT', NAVY, 'wifi'),
  'machine-monitoring-cost-india': ('What monitoring *costs* in India', 'Buying guide', NAVY, 'rupee'),
  'how-to-choose-machine-monitoring-system': ('*10 questions* before you buy', 'Buying guide', ORANGE, 'check'),
  # industries (Solutions by industry, 1 Dec 2026)
  'manufacturing-solutions-by-industry': ('Built for how your *industry* makes parts', 'Industries', ORANGE, 'check'),
  'aerospace-manufacturing-traceability': ('Aerospace part *traceability*', 'Aerospace', NAVY, 'shield'),
  'auto-component-manufacturing-software': ('Thousands of parts, *zero* blind spots', 'Auto components', ORANGE, 'chart'),
  'precision-engineering-production-software': ('Tight tolerances, *proven* part by part', 'Precision engineering', NAVY, 'gear'),
  'defense-manufacturing-traceability': ('Every serial, kept *inside* your plant', 'Defense', NAVY, 'shield'),
  'medical-device-manufacturing-software': ('Batch records *without* the paper', 'Medical devices', ORANGE, 'check'),
  'pump-valve-manufacturing-traceability': ('From casting to *test bench*', 'Pumps & valves', NAVY, 'pulse'),
  'power-equipment-manufacturing-software': ('Heavy parts, long cycles, *nothing lost*', 'Energy & power', ORANGE, 'bolt'),
  'rotomolding-production-software': ('Every arm. Every cycle. *Every lot.*', 'Rotomolding', NAVY, 'temp'),
  'injection-molding-mes': ('Every shot. Every mold. *Every lot.*', 'Injection molding', ORANGE, 'gear'),
  # teams (Solutions by team, 1 Dec 2026)
  'shop-floor-software-for-every-role': ('One system. *Every person* on the floor.', 'By team', NAVY, 'check'),
  'digital-work-instructions-for-operators': ('Guided steps. *The right alert.*', 'Operator', ORANGE, 'check'),
  'maintenance-alerts-and-breakdown-tracking': ('Fix it *before* it breaks', 'Maintenance', NAVY, 'pulse'),
  'shift-production-monitoring-for-supervisors': ('See every machine, *every shift*', 'Supervisor', ORANGE, 'clock'),
  'bottleneck-analysis-for-production-managers': ('Find the *bottleneck* with data', 'Production manager', NAVY, 'chart'),
  'quality-control-software-for-manufacturing': ('Catch the error *at the gate*', 'Quality engineer', ORANGE, 'shield'),
  'plant-performance-dashboard': ('The whole plant on *one screen*', 'Plant head', NAVY, 'chart'),
  'manufacturing-management-dashboard': ('Capacity and *ROI* you can see', 'Management', ORANGE, 'rupee'),
}

def gradient(t):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    k = np.clip((xx / W) * .55 + (yy / H) * .45, 0, 1)[..., None]
    a = np.array(t['a'], np.float32) * (1 - k) + np.array(t['b'], np.float32) * k
    return Image.fromarray(a.astype(np.uint8)).convert('RGBA')

def icon(d, kind, cx, cy, r, col):
    w = max(4, r // 6)
    if kind == 'chart':
        for i, h in enumerate((.45, .75, .55, 1.0)):
            x = cx - r * .6 + i * r * .38; d.rounded_rectangle((x, cy + r * .55 - r * 1.1 * h, x + r * .24, cy + r * .55), 4, fill=col)
    elif kind == 'clock':
        d.ellipse((cx - r * .62, cy - r * .62, cx + r * .62, cy + r * .62), outline=col, width=w); d.line((cx, cy, cx, cy - r * .4), fill=col, width=w); d.line((cx, cy, cx + r * .32, cy), fill=col, width=w)
    elif kind == 'gear':
        for i in range(8):
            a = i * math.pi / 4; d.line((cx + math.cos(a) * r * .4, cy + math.sin(a) * r * .4, cx + math.cos(a) * r * .66, cy + math.sin(a) * r * .66), fill=col, width=w + 4)
        d.ellipse((cx - r * .46, cy - r * .46, cx + r * .46, cy + r * .46), outline=col, width=w); d.ellipse((cx - r * .14, cy - r * .14, cx + r * .14, cy + r * .14), fill=col)
    elif kind == 'shield':
        d.polygon([(cx, cy - r * .62), (cx + r * .52, cy - r * .38), (cx + r * .46, cy + r * .2), (cx, cy + r * .62), (cx - r * .46, cy + r * .2), (cx - r * .52, cy - r * .38)], outline=col, width=w)
        d.line((cx - r * .2, cy, cx - r * .03, cy + r * .17, cx + r * .24, cy - r * .16), fill=col, width=w)
    elif kind == 'qr':
        s = r * .2
        for (i, j) in [(0, 0), (2, 0), (0, 2), (1, 1), (2, 2), (3, 1), (1, 3), (3, 3)]:
            d.rectangle((cx - r * .5 + i * s * 1.05, cy - r * .5 + j * s * 1.05, cx - r * .5 + i * s * 1.05 + s, cy - r * .5 + j * s * 1.05 + s), fill=col)
    elif kind == 'moon':
        d.ellipse((cx - r * .5, cy - r * .5, cx + r * .5, cy + r * .5), fill=col)
    elif kind == 'temp':
        d.rounded_rectangle((cx - r * .12, cy - r * .6, cx + r * .12, cy + r * .2), 12, outline=col, width=w); d.ellipse((cx - r * .26, cy + r * .1, cx + r * .26, cy + r * .62), fill=col)
    elif kind == 'flame':
        d.polygon([(cx, cy - r * .62), (cx + r * .42, cy + r * .1), (cx + r * .3, cy + r * .5), (cx, cy + r * .62), (cx - r * .3, cy + r * .5), (cx - r * .42, cy + r * .1)], fill=col)
    elif kind == 'bolt':
        d.polygon([(cx + r * .1, cy - r * .62), (cx - r * .38, cy + r * .08), (cx - r * .02, cy + r * .08), (cx - r * .12, cy + r * .62), (cx + r * .38, cy - r * .08), (cx + r * .02, cy - r * .08)], fill=col)
    elif kind == 'pulse':
        d.line([(cx - r * .62, cy), (cx - r * .28, cy), (cx - r * .12, cy - r * .42), (cx + r * .08, cy + r * .42), (cx + r * .24, cy), (cx + r * .62, cy)], fill=col, width=w, joint='curve')
    elif kind == 'wifi':
        for k, rr in enumerate((.62, .42, .22)):
            d.arc((cx - r * rr, cy - r * rr + r * .2, cx + r * rr, cy + r * rr + r * .2), 215, 325, fill=col, width=w)
        d.ellipse((cx - r * .08, cy + r * .16, cx + r * .08, cy + r * .32), fill=col)
    elif kind == 'cloud':
        d.ellipse((cx - r * .55, cy - r * .1, cx - r * .05, cy + r * .4), fill=col); d.ellipse((cx - r * .25, cy - r * .42, cx + r * .3, cy + r * .2), fill=col); d.ellipse((cx + r * .05, cy - r * .1, cx + r * .58, cy + r * .4), fill=col); d.rectangle((cx - r * .3, cy + r * .1, cx + r * .32, cy + r * .4), fill=col)
    elif kind == 'rupee':
        f = ImageFont.truetype(FB, int(r * 1.1)); d.text((cx, cy), '₹', font=ImageFont.truetype(r'C:\Windows\Fonts\arialbd.ttf', int(r * 1.0)), fill=col, anchor='mm')
    elif kind == 'check':
        d.line((cx - r * .38, cy, cx - r * .08, cy + r * .3, cx + r * .42, cy - r * .3), fill=col, width=w + 2, joint='curve')

def badge(base, kind, cx, cy, r, fill, col):
    sh = Image.new('RGBA', base.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).ellipse((cx - r, cy - r + 10, cx + r, cy + r + 10), fill=(0, 0, 0, 70))
    base.alpha_composite(sh.filter(ImageFilter.GaussianBlur(14)))
    d = ImageDraw.Draw(base); d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=fill)
    icon(d, kind, cx, cy, r, col)

def photo_card(base, im, x, y, w, h, angle):
    im = im.convert('RGB'); sw, sh = im.size; sc = max(w / sw, h / sh)
    im = im.resize((int(sw * sc), int(sh * sc)), Image.LANCZOS)
    im = im.crop(((im.width - w) // 2, (im.height - h) // 2, (im.width - w) // 2 + w, (im.height - h) // 2 + h))
    bd = 12; card = Image.new('RGBA', (w + bd * 2, h + bd * 2), (0, 0, 0, 0))
    ImageDraw.Draw(card).rounded_rectangle((0, 0, w + bd * 2 - 1, h + bd * 2 - 1), 34, fill=(255, 255, 255, 255))
    m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, h - 1), 24, fill=255)
    card.paste(im, (bd, bd), m)
    card = card.rotate(angle, Image.BICUBIC, expand=True)
    sh = Image.new('RGBA', base.size, (0, 0, 0, 0))
    sh.paste((0, 0, 0, 110), (x + 30, y + 46), card.split()[3])
    base.alpha_composite(sh.filter(ImageFilter.GaussianBlur(34)))
    base.alpha_composite(card, (x, y))

def card(im, slug):
    """clean, balanced layout: text column left (vertically centred), straight photo card right"""
    head, label, t, ic = SPEC[slug]
    keycol = t['key']
    base = gradient(t)
    deco = Image.new('RGBA', base.size, (0, 0, 0, 0)); dd = ImageDraw.Draw(deco)
    dd.ellipse((780, -300, 1900, 760), fill=(255, 255, 255, 24 if t is ORANGE else 12))
    for rr in (360, 450):
        dd.ellipse((1155 - rr, 500 - rr, 1155 + rr, 500 + rr), outline=t['ring'], width=3)
    for i in range(6):
        for j in range(4):
            dd.ellipse((90 + i * 26, 60 + j * 26, 96 + i * 26, 66 + j * 26), fill=t['dots'])
    base.alpha_composite(deco)
    # photo card: straight, centred in the right half
    cw, ch = 720, 560; cx0 = 790; cy0 = (H - ch) // 2 - 12
    photo_card(base, im, cx0, cy0, cw, ch, 0)
    badge(base, ic, cx0 + cw + 12, cy0 + 22, 56, (255, 255, 255, 255), (229, 98, 10))
    d = ImageDraw.Draw(base)
    # headline words (keyword highlighted, punctuation glued)
    fh = ImageFont.truetype(FB, 90); maxw = 600; lh = 104
    words = []; on = False
    for chunk in head.split('*'):
        parts = chunk.split(' ')
        for k, w in enumerate(parts):
            if not w: continue
            glue = (k == 0 and not chunk.startswith(' ') and words and not w[0].isalnum())
            words.append((w, on, glue))
        on = not on
    lines = []; cur = []
    for w in words:
        test = ''.join(('' if g else ' ') + x for x, _, g in cur + [w]).strip()
        if cur and d.textlength(test, font=fh) > maxw: lines.append(cur); cur = [w]
        else: cur.append(w)
    lines.append(cur); lines = lines[:4]
    # vertical centring of pill + headline in the area above the logo
    block = 56 + 36 + len(lines) * lh
    top = max(150, (H - 140 - block) // 2 + 10)
    fl = ImageFont.truetype(FB, 30); lt = label.upper(); lw = d.textlength(lt, font=fl)
    pill = Image.new('RGBA', base.size, (0, 0, 0, 0)); ImageDraw.Draw(pill).rounded_rectangle((90, top, 90 + lw + 58, top + 56), 28, fill=t['pill']); base.alpha_composite(pill)
    d = ImageDraw.Draw(base); d.ellipse((111, top + 21, 125, top + 35), fill=(247, 134, 30) if t is NAVY else (255, 255, 255)); d.text((135, top + 10), lt, font=fl, fill=t['pilltxt'])
    y = top + 56 + 36
    for ln in lines:
        x = 86
        for i, (w, hi, g) in enumerate(ln):
            if g and i: x -= d.textlength(' ', font=fh)
            d.text((x, y), w, font=fh, fill=keycol if hi else t['text']); x += d.textlength(w + ' ', font=fh)
        y += lh
    # brand
    lg = Image.open(LOGO).convert('RGBA'); lg = lg.resize((260, int(260 * lg.height / lg.width)), Image.LANCZOS)
    if t is ORANGE:
        a = np.asarray(lg).copy(); a[..., :3] = 255; lg = Image.fromarray(a)
    base.alpha_composite(lg, (90, H - 130))
    return base.convert('RGB')
