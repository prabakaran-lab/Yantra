"""Hero images for the industry pages: 5:4 crops, saved as webp (large + small)."""
from PIL import Image, ImageEnhance
import os
J = {  # slug: (source, focus x 0..1, focus y 0..1, crop height fraction)
 'aerospace': ('scripts/thumbsrc/cut1.png', .55, .5, 1),
 'auto-components': ('scripts/thumbsrc/robot1.png', .5, .5, .9),
 'precision-engineering': ('public/img/solution/cnc.webp', .5, .5, 1),
 'defense': ('scripts/thumbsrc/plant1.png', .5, .5, 1),
 'medical-devices': ('scripts/thumbsrc/eng1.png', .62, .5, 1),
 'pumps-valves': ('scripts/thumbsrc/casting.png', .55, .42, .86),
 'energy': ('public/img/solution/welding.webp', .5, .5, 1),
 'rotomolding': ('public/img/machines/rotomolding.webp', .5, .5, 1),
 'injection-molding': ('public/img/solution/imm.webp', .5, .5, 1),
}
for slug, (src, fx, fy, hf) in J.items():
    im = Image.open(src).convert('RGB'); W, H = im.size
    ch = int(H * hf); cw = int(ch * 5 / 4)
    if cw > W: cw = W; ch = int(cw * 4 / 5)
    x = int(min(max(fx * W - cw / 2, 0), W - cw)); y = int(min(max(fy * H - ch / 2, 0), H - ch))
    c = im.crop((x, y, x + cw, y + ch)); c = ImageEnhance.Contrast(c).enhance(1.04)
    c.resize((1000, 800), Image.LANCZOS).save(f'public/img/industries/{slug}.webp', quality=84)
    c.resize((500, 400), Image.LANCZOS).save(f'public/img/industries/{slug}-sm.webp', quality=82)
    print(slug, im.size, (cw, ch))

# hub: a 2x2 collage of four industries
t = Image.new('RGB', (1000, 800), (255, 255, 255))
for i, k in enumerate(['aerospace', 'auto-components', 'medical-devices', 'injection-molding']):
    t.paste(Image.open(f'public/img/industries/{k}.webp').resize((497, 397), Image.LANCZOS), ((i % 2) * 503, (i // 2) * 403))
t.save('public/img/industries/industries.webp', quality=84); t.resize((500, 400), Image.LANCZOS).save('public/img/industries/industries-sm.webp', quality=82)
