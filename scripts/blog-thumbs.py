"""Blog thumbnails: one art-directed photo per article, made from Yantra24x7's own material only
(real film frames, event photos, product shots, machine renders). Every image gets the same crop ratio (16:10),
the same warm grade, a soft vignette and fine grain, so the blog reads as one set.
Output: public/img/blog/<slug>.webp (1600x1000) and <slug>-sm.webp (800x500).   Run: python scripts/blog-thumbs.py"""
import os
from PIL import Image, ImageFilter, ImageEnhance, ImageChops, ImageDraw
import numpy as np
import sys as _s; _s.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import thumb_card

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(R, *a)
SRC = P('scripts', 'thumbsrc'); OUT = P('public', 'img', 'blog'); os.makedirs(OUT, exist_ok=True)
EV = P('public', 'img', 'gallery', 'events')
W, H = 1600, 1000

def load(p): return Image.open(p).convert('RGBA' if p.endswith('.png') or 'machines' in p else 'RGB')

def crop(im, box):
    """box = (cx, cy, w) as fractions: centre and width of a 16:10 window."""
    iw, ih = im.size; cx, cy, w = box
    cw = w * iw; ch = cw * 10 / 16
    if ch > ih: ch = ih; cw = ch * 16 / 10
    x0 = min(max(cx * iw - cw / 2, 0), iw - cw); y0 = min(max(cy * ih - ch / 2, 0), ih - ch)
    return im.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((W, H), Image.LANCZOS)

def grade(im, tone='warm', exp=1.0):
    im = im.convert('RGB')
    a = np.asarray(im).astype(np.float32) / 255
    a = np.clip(a * exp, 0, 1)
    a = a * a * (3 - 2 * a) * .35 + a * .65                       # gentle S-curve
    lum = a.mean(2, keepdims=True)
    if tone == 'warm':  sh, hi = np.array([.02, .05, .08]), np.array([1.0, .93, .84])
    elif tone == 'night': sh, hi = np.array([.0, .04, .12]), np.array([.86, .92, 1.0])
    else: sh, hi = np.array([.01, .03, .05]), np.array([1.0, .97, .93])
    a = a * (1 - .22 * (1 - lum)) + sh * (1 - lum) * .9             # tinted shadows
    a = a * (1 - .18 * lum) + a * hi * .18 * lum * 1.0 / .18 * .18 + (a * hi - a) * .25 * lum
    a = np.clip(a, 0, 1)
    out = Image.fromarray((a * 255).astype(np.uint8))
    out = ImageEnhance.Color(out).enhance(1.06)
    out = out.filter(ImageFilter.UnsharpMask(radius=1.2, percent=90, threshold=1))
    # vignette
    yy, xx = np.mgrid[0:H, 0:W]; d = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
    v = np.clip(1 - .10 * (d - .75).clip(0) ** 1.6, .85, 1)[..., None]
    b = np.asarray(out).astype(np.float32) * v
    # fine film grain
    
    return Image.fromarray(np.clip(b, 0, 255).astype(np.uint8))

def backdrop(src, box, blur=18, tone='warm', exp=1.0):
    bg = crop(load(src).convert('RGB'), box).filter(ImageFilter.GaussianBlur(blur))
    return grade(bg, tone, exp)

def place(bg, fg_path, cx, cy, width, glow=None, shadow=.55):
    fg = Image.open(fg_path).convert('RGBA')
    bb = fg.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    if bb: fg = fg.crop(bb)
    w = int(W * width); h = int(fg.height * w / fg.width); fg = fg.resize((w, h), Image.LANCZOS)
    x = int(cx * W - w / 2); y = int(cy * H - h / 2)
    base = bg.convert('RGBA')
    if glow:
        g = Image.new('RGBA', base.size, (0, 0, 0, 0)); gd = ImageDraw.Draw(g)
        gd.ellipse((x - w * .1, y - h * .05, x + w * 1.1, y + h * 1.05), fill=glow)
        base = Image.alpha_composite(base, g.filter(ImageFilter.GaussianBlur(90)))
    sh = Image.new('RGBA', base.size, (0, 0, 0, 0)); sd = ImageDraw.Draw(sh)
    sd.ellipse((x + w * .08, y + h * .9, x + w * .92, y + h * 1.06), fill=(30, 20, 10, int(255 * shadow)))
    base = Image.alpha_composite(base, sh.filter(ImageFilter.GaussianBlur(26)))
    # warm light wrap on the product so it sits in the scene
    fa = np.asarray(fg).astype(np.float32); fa[..., :3] = fa[..., :3] * np.array([1.02, 1.0, .96]); fg = Image.fromarray(np.clip(fa, 0, 255).astype(np.uint8))
    base.alpha_composite(fg, (x, y))
    return base.convert('RGB')

def screen(bg, ui_path, cx, cy, width, tilt=0):
    ui = Image.open(ui_path).convert('RGB'); w = int(W * width); h = int(ui.height * w / ui.width)
    ui = ui.resize((w, h), Image.LANCZOS)
    pad = 18; frame = Image.new('RGBA', (w + pad * 2, h + pad * 2), (22, 30, 38, 255))
    m = Image.new('L', frame.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, *frame.size), 26, fill=255); frame.putalpha(m)
    frame.paste(ui, (pad, pad))
    if tilt: frame = frame.rotate(tilt, Image.BICUBIC, expand=True)
    base = bg.convert('RGBA'); x = int(cx * W - frame.width / 2); y = int(cy * H - frame.height / 2)
    sh = Image.new('RGBA', base.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle((x + 30, y + 50, x + frame.width - 10, y + frame.height + 40), 40, fill=(20, 14, 8, 150))
    base = Image.alpha_composite(base, sh.filter(ImageFilter.GaussianBlur(40)))
    base.alpha_composite(frame, (x, y))
    return base.convert('RGB')

S = lambda n: os.path.join(SRC, n + '.png')
E = lambda n: os.path.join(EV, n + '.webp')
I = lambda *a: P('public', 'img', *a) if os.path.exists(P('public', 'img', *a)) else P('scripts', 'thumbsrc', *a)  # big source images live in scripts/thumbsrc
GW_ANT = P('Yantra24x7 Industrial IoT Gateway Isolated.png')

def photo(src, box, tone='warm', exp=1.0): return grade(crop(load(src).convert('RGB'), box), tone, exp)

def studio(tone=(255, 253, 249), glow=(255, 196, 140)):
    """clean warm studio backdrop: soft radial light, a floor line and gentle shadow, no photo"""
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.sqrt(((xx - W * .5) / W) ** 2 + ((yy - H * .42) / H) ** 2)
    base = np.array(tone, np.float32); edge = np.array((240, 232, 222), np.float32)
    a = base * (1 - np.clip(d * 1.5, 0, 1))[..., None] + edge * np.clip(d * 1.5, 0, 1)[..., None]
    g = np.clip(1 - d * 2.4, 0, 1)[..., None] * (np.array(glow, np.float32) - a) * .35
    a = a + g
    floor = (yy > H * .74)[..., None]; a = np.where(floor, a * .94, a)
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    b = np.asarray(im).astype(np.float32)
    return Image.fromarray(np.clip(b, 0, 255).astype(np.uint8))

def ui_crop(src, box, out):
    im = Image.open(src).convert('RGB'); iw, ih = im.size
    im.crop((int(box[0] * iw), int(box[1] * ih), int(box[2] * iw), int(box[3] * ih))).save(out); return out

PROD = I('products', 'production.webp')
def grid4(paths):
    """2x2 collage (16:10) for hub guides"""
    out = Image.new('RGB', (W, H), (255, 255, 255)); gw, gh = (W - 12) // 2, (H - 12) // 2
    for k, src in enumerate(paths):
        im = load(src).convert('RGB'); sc = max(gw / im.width, gh / im.height)
        im = im.resize((int(im.width * sc) + 1, int(im.height * sc) + 1), Image.LANCZOS)
        im = im.crop(((im.width - gw) // 2, (im.height - gh) // 2, (im.width - gw) // 2 + gw, (im.height - gh) // 2 + gh))
        out.paste(im, ((k % 2) * (gw + 12), (k // 2) * (gh + 12)))
    return grade(out)

JOBS = {
  'how-to-calculate-oee':              lambda: screen(studio(), PROD, .5, .5, .72),
  'what-is-oee':                       lambda: photo(E('himtex-2026-01'), (.42, .42, .82)),
  'what-is-machine-downtime':          lambda: photo(S('plant1'), (.5, .45, .85)),
  'monitor-old-cnc-machine':           lambda: photo(I('solution', 'cnc.webp'), (.5, .5, 1)),
  'fanuc-mtconnect-opc-ua-explained':  lambda: place(studio((240, 244, 250), (150, 190, 255)), GW_ANT, .5, .54, .44, glow=(130, 170, 255, 90)),
  'what-is-part-traceability':         lambda: photo(S('casting'), (.58, .48, .82), exp=1.05),
  'what-is-dpm-code':                  lambda: photo(S('tf31'), (.66, .32, .5), exp=1.0),
  'iatf-16949-traceability-explained': lambda: photo(S('robot1'), (.47, .5, .86)),
  'poka-yoke-examples-machining':      lambda: screen(studio(glow=(255, 170, 150)), ui_crop(S('tf53'), (.12, .03, .86, .99), os.path.join(SRC, 'lock-ui.png')), .5, .5, .46),
  'downtime-tracking-shift-log':       lambda: photo(E('imtex-2023-02'), (.5, .5, 1)),
  'why-cnc-machines-idle-night-shift': lambda: photo(S('cut3'), (.6, .45, .9), tone='night', exp=.82),
  'what-is-piat-rotomolding':          lambda: place(studio(), I('piatiq.png'), .5, .52, .5, glow=(255, 150, 70, 120)),
  'rotomolding-oven-gas-cost':         lambda: place(studio(glow=(255, 150, 90)), I('machines', 'rotomolding.webp'), .5, .54, .7, glow=(255, 110, 40, 150)),
  'rotomolding-cycle-control':         lambda: screen(studio(), I('dashboard.png'), .5, .5, .76),
  'energy-cost-per-part':              lambda: photo(I('solution', 'welding.webp'), (.5, .5, 1)),
  'cnc-tool-life-explained':           lambda: photo(S('spindle2'), (.25, .5, .5), exp=1.02),
  'what-is-predictive-maintenance':    lambda: photo(S('eng1'), (.55, .45, .9)),
  'cnc-spindle-load-explained':        lambda: photo(I('solution', 'cnc.webp'), (.5, .5, 1)),
  'what-is-edge-ai-accelerator':       lambda: place(studio(), I('gateway-cut.png'), .5, .53, .5, glow=(255, 180, 100, 120)),
  'cloud-or-local-server-factory-data':lambda: photo(E('imtex-2025-13'), (.5, .4, 1)),
  'stop-wrong-cnc-program':            lambda: photo(I('solution', 'robot.webp'), (.5, .45, 1)),
  'as9100-part-records':               lambda: photo(S('robot2'), (.5, .34, .72)),
  'how-to-monitor-injection-molding-machines': lambda: photo(I('solution', 'imm.webp'), (.5, .5, 1)),
  'euromap-63-vs-77':                  lambda: place(studio((236, 242, 250), (140, 180, 240)), I('machines', 'injection-molding.webp'), .5, .55, .8, glow=(150, 190, 255, 90)),
  'machine-monitoring-cost-india':     lambda: photo(E('himtex-2026-05'), (.5, .5, 1)),
  'how-to-choose-machine-monitoring-system': lambda: photo(E('intec-2026-05'), (.5, .5, 1)),
  'what-is-industrial-iot':            lambda: place(studio(), S('plant-floor'), .5, .5, .9, shadow=.15),
  'why-cnc-machines-sit-idle':         lambda: photo(E('imtex-2025-09'), (.5, .5, 1)),
  'manufacturing-solutions-by-industry': lambda: photo(I('industries', 'industries.webp'), (.5, .5, 1)),
  'aerospace-manufacturing-traceability': lambda: photo(I('industries', 'aerospace.webp'), (.5, .5, 1)),
  'auto-component-manufacturing-software': lambda: photo(I('industries', 'auto-components.webp'), (.5, .5, 1)),
  'precision-engineering-production-software': lambda: photo(I('industries', 'precision-engineering.webp'), (.5, .5, 1)),
  'defense-manufacturing-traceability': lambda: photo(I('industries', 'defense.webp'), (.5, .5, 1)),
  'medical-device-manufacturing-software': lambda: photo(I('industries', 'medical-devices.webp'), (.55, .5, 1)),
  'pump-valve-manufacturing-traceability': lambda: photo(I('industries', 'pumps-valves.webp'), (.5, .5, 1), exp=1.05),
  'power-equipment-manufacturing-software': lambda: photo(I('industries', 'energy.webp'), (.5, .5, 1)),
  'rotomolding-production-software': lambda: photo(I('industries', 'rotomolding.webp'), (.5, .5, 1)),
  'injection-molding-mes': lambda: photo(I('industries', 'injection-molding.webp'), (.5, .5, 1)),
  'shop-floor-software-for-every-role': lambda: grid4([I('products', 'paperless.webp'), I('products', 'health.webp'), I('ai-camera-read.webp'), I('what-dash.webp')]),
  'digital-work-instructions-for-operators': lambda: screen(studio(), I('products', 'paperless.webp'), .5, .5, .8),
  'maintenance-alerts-and-breakdown-tracking': lambda: screen(studio(glow=(255, 170, 120)), I('products', 'health.webp'), .5, .5, .8),
  'shift-production-monitoring-for-supervisors': lambda: screen(studio(), I('what-dash.webp'), .5, .5, .8),
  'bottleneck-analysis-for-production-managers': lambda: photo(E('himtex-2026-04'), (.5, .5, 1)),
  'quality-control-software-for-manufacturing': lambda: photo(I('ai-camera-read.webp'), (.5, .5, 1)),
  'plant-performance-dashboard': lambda: photo(E('imtex-2023-05'), (.5, .45, 1)),
  'manufacturing-management-dashboard': lambda: photo(E('imtex-2023-03'), (.5, .42, 1)),
}



CAT = {'how-to-calculate-oee': 'OEE', 'what-is-oee': 'OEE', 'what-is-machine-downtime': 'DOWNTIME', 'downtime-tracking-shift-log': 'DOWNTIME',
       'monitor-old-cnc-machine': 'MACHINES', 'why-cnc-machines-idle-night-shift': 'MACHINES', 'why-cnc-machines-sit-idle': 'MACHINES',
       'stop-wrong-cnc-program': 'MACHINES', 'how-to-monitor-injection-molding-machines': 'MACHINES',
       'what-is-part-traceability': 'TRACEABILITY', 'what-is-dpm-code': 'TRACEABILITY', 'iatf-16949-traceability-explained': 'AUDITS',
       'poka-yoke-examples-machining': 'QUALITY', 'as9100-part-records': 'AUDITS',
       'what-is-piat-rotomolding': 'ROTOMOLDING', 'rotomolding-oven-gas-cost': 'ROTOMOLDING', 'rotomolding-cycle-control': 'ROTOMOLDING',
       'energy-cost-per-part': 'ENERGY', 'cnc-tool-life-explained': 'MAINTENANCE', 'what-is-predictive-maintenance': 'MAINTENANCE',
       'cnc-spindle-load-explained': 'MAINTENANCE', 'fanuc-mtconnect-opc-ua-explained': 'CONNECTIVITY', 'what-is-edge-ai-accelerator': 'CONNECTIVITY',
       'cloud-or-local-server-factory-data': 'DATA', 'euromap-63-vs-77': 'CONNECTIVITY', 'what-is-industrial-iot': 'INDUSTRIAL IOT',
       'machine-monitoring-cost-india': 'BUYING GUIDE', 'how-to-choose-machine-monitoring-system': 'BUYING GUIDE'}
HEAD = {'how-to-calculate-oee': 'How to\ncalculate OEE', 'what-is-oee': 'What is\nOEE?', 'what-is-machine-downtime': 'The real cost\nof downtime',
        'downtime-tracking-shift-log': 'A simple\nshift log', 'monitor-old-cnc-machine': 'Monitor an\nold CNC machine', 'why-cnc-machines-idle-night-shift': 'Idle on the\nnight shift',
        'why-cnc-machines-sit-idle': 'Why CNC\nmachines sit idle', 'stop-wrong-cnc-program': 'Stop the wrong\nCNC program', 'how-to-monitor-injection-molding-machines': 'Monitor injection\nmolding',
        'what-is-part-traceability': 'What is part\ntraceability?', 'what-is-dpm-code': 'What is a\nDPM code?', 'iatf-16949-traceability-explained': 'IATF 16949\ntraceability',
        'poka-yoke-examples-machining': '5 poka-yoke\nexamples', 'as9100-part-records': 'AS9100\npart records', 'what-is-piat-rotomolding': 'What is PIAT?',
        'rotomolding-oven-gas-cost': 'Cut oven gas\nper part', 'rotomolding-cycle-control': 'Rotomolding\ncycle control', 'energy-cost-per-part': 'Energy cost\nper part',
        'cnc-tool-life-explained': 'When to change\na CNC tool', 'what-is-predictive-maintenance': 'Predictive\nmaintenance', 'cnc-spindle-load-explained': 'Spindle load,\nexplained',
        'fanuc-mtconnect-opc-ua-explained': 'FANUC, MTConnect\nor OPC UA?', 'what-is-edge-ai-accelerator': 'What is an edge\nAI accelerator?', 'cloud-or-local-server-factory-data': 'Cloud or\nlocal server?',
        'euromap-63-vs-77': 'Euromap\n63 vs 77', 'what-is-industrial-iot': 'What is\nIndustrial IoT?', 'machine-monitoring-cost-india': 'What monitoring\ncosts in India',
        'how-to-choose-machine-monitoring-system': '10 questions\nbefore you buy'}
from PIL import ImageFont
FB = r'C:\Windows\Fonts\segoeuib.ttf'; FR = r'C:\Windows\Fonts\segoeui.ttf'

def card(im, slug):
    """one template for every thumbnail: navy text panel left, image full height right, no margins"""
    out = Image.new('RGB', (W, H), (18, 33, 47))
    pw = 640                                    # text panel width
    iw = W - pw + 120                           # image overlaps the panel edge, faded
    src = im.convert('RGB'); sw, sh = src.size
    sc = max(iw / sw, H / sh); src = src.resize((int(sw * sc), int(sh * sc)), Image.LANCZOS)
    x0 = (src.width - iw) // 2; src = src.crop((x0, (src.height - H) // 2, x0 + iw, (src.height - H) // 2 + H))
    mask = Image.new('L', (iw, H), 255); md = ImageDraw.Draw(mask)
    for i in range(160): md.line([(i, 0), (i, H)], fill=int(255 * (i / 160) ** 1.4))
    out.paste(src, (W - iw, 0), mask)
    # panel texture: soft orange glow bottom-left
    g = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(g).ellipse((-300, H - 380, 520, H + 360), fill=(247, 134, 30, 70))
    out = Image.alpha_composite(out.convert('RGBA'), g.filter(ImageFilter.GaussianBlur(110))).convert('RGB')
    d = ImageDraw.Draw(out)
    # brand mark + topic
    d.rounded_rectangle((80, 96, 80 + 54, 96 + 8), 4, fill=(247, 134, 30))
    ft = ImageFont.truetype(FB, 30); d.text((80, 128), CAT.get(slug, 'GUIDE'), font=ft, fill=(255, 179, 107), spacing=4)
    # headline: one fixed size for every thumbnail, wrapped to the panel
    fh = ImageFont.truetype(FB, 70)
    words = HEAD.get(slug, slug).replace(chr(10), ' ').split(); lines = []; cur = ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=fh) <= pw - 140: cur = t
        else: lines.append(cur); cur = w
    lines.append(cur)
    y = 214
    for l in lines:
        d.text((78, y), l, font=fh, fill=(255, 255, 255)); y += 84
    # footer
    ff = ImageFont.truetype(FB, 28); d.text((80, H - 118), 'Yantra24x7', font=ff, fill=(255, 255, 255))
    fr = ImageFont.truetype(FR, 26); d.text((80 + d.textlength('Yantra24x7 ', font=ff), H - 116), '· Shop-floor guide', font=fr, fill=(168, 180, 192))
    return out

def frame(im):
    """one uniform look for every thumbnail: the same warm backdrop, a rounded photo panel, one soft shadow"""
    bg = Image.new('RGB', (W, H), (0, 0, 0))
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    t = (xx / W * .45 + yy / H * .55)[..., None]
    a = np.array((255, 244, 230), np.float32) * (1 - t) + np.array((252, 222, 188), np.float32) * t
    bg = Image.fromarray(a.astype(np.uint8))
    pw, ph = 1440, 900; x0, y0 = (W - pw) // 2, (H - ph) // 2 + 6
    panel = im.convert('RGB').resize((pw, ph), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1, percent=60, threshold=1))
    m = Image.new('L', (pw, ph), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, pw - 1, ph - 1), 34, fill=255)
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle((x0 + 10, y0 + 26, x0 + pw - 10, y0 + ph + 18), 40, fill=(120, 60, 10, 90))
    out = Image.alpha_composite(bg.convert('RGBA'), sh.filter(ImageFilter.GaussianBlur(26)))
    edge = Image.new('RGBA', (pw + 4, ph + 4), (0, 0, 0, 0)); ImageDraw.Draw(edge).rounded_rectangle((0, 0, pw + 3, ph + 3), 36, fill=(255, 255, 255, 230))
    out.alpha_composite(edge, (x0 - 2, y0 - 2))
    out.paste(panel, (x0, y0), m)
    return out.convert('RGB')

if __name__ == '__main__':
    import sys
    only = sys.argv[1:]
    for slug, job in JOBS.items():
        if only and slug not in only: continue
        im = thumb_card.card(job(), slug)
        im.save(os.path.join(OUT, slug + '.webp'), 'WEBP', quality=90, method=6)
        im.resize((800, 500), Image.LANCZOS).save(os.path.join(OUT, slug + '-sm.webp'), 'WEBP', quality=88, method=6)
        print('ok', slug)
