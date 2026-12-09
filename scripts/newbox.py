"""Cut the new Edge AI Accelerator photo out of its white background and write every size the site uses."""
import numpy as np, cv2
from PIL import Image, ImageFilter
src = Image.open('scripts/src/edge-box-new.webp').convert('RGB'); a = np.asarray(src).astype(np.int16)
h, w = a.shape[:2]
# near-white pixels connected to the border = background
white = ((a.min(2) > 232) & (a.max(2) - a.min(2) < 14)).astype(np.uint8)
mask = np.zeros((h + 2, w + 2), np.uint8); bg = np.zeros((h, w), np.uint8)
ff = white.copy() * 255
for x, y in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (w // 2, h - 1), (0, h // 2), (w - 1, h // 2)]:
    if ff[y, x] == 255: cv2.floodFill(ff, mask, (x, y), 128)
bg = (ff == 128)
alpha = np.where(bg, 0, 255).astype(np.uint8)
alpha = cv2.morphologyEx(alpha, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
alpha = Image.fromarray(alpha).filter(ImageFilter.GaussianBlur(1.1))
out = src.convert('RGBA'); out.putalpha(alpha)
out = out.crop(out.getbbox())
print('cutout', out.size)
def fit(size, pad=0.04):
    W, H = size; c = Image.new('RGBA', size, (0, 0, 0, 0))
    s = min(W * (1 - 2 * pad) / out.width, H * (1 - 2 * pad) / out.height)
    im = out.resize((round(out.width * s), round(out.height * s)), Image.LANCZOS)
    c.alpha_composite(im, ((W - im.width) // 2, (H - im.height) // 2)); return c
for path, size, fmt in [('public/img/gateway-cut.webp', (1272, 856), 'WEBP'), ('scripts/thumbsrc/gateway-cut.png', (1272, 856), 'PNG'),
                        ('public/img/gateway.png', (1406, 946), 'PNG'), ('public/img/scene/gateway.webp', (240, 161), 'WEBP'),
                        ('public/img/what-gateway.webp', (520, 350), 'WEBP')]:
    im = fit(size); im.save(path, fmt, **({'quality': 92, 'method': 6} if fmt == 'WEBP' else {'optimize': True})); print('ok', path)
fit((1272, 856)).save('scripts/thumbsrc/newbox-check.png')
