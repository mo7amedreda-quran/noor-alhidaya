#!/usr/bin/env python3
"""يولّد أيقونات التطبيق (PNG) وفافيكون SVG — نجمة ثمانية ذهبية على زمردي غامق."""
import math, os
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'icons')
os.makedirs(OUT, exist_ok=True)

BG = (7, 19, 15, 255)
GOLD = (200, 169, 106, 255)

def square_points(cx, cy, r, offset_deg):
    return [(cx + r * math.cos(math.radians(offset_deg + 90 * i)),
             cy + r * math.sin(math.radians(offset_deg + 90 * i))) for i in range(4)]

def draw_icon(size, star_ratio, border=True, rounded=True):
    ss = 4  # supersampling
    img = Image.new('RGBA', (size * ss, size * ss), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    S = size * ss
    radius = int(S * 0.22) if rounded else 0
    d.rounded_rectangle([0, 0, S - 1, S - 1], radius=radius, fill=BG)
    if border:
        pad = int(S * 0.07)
        d.rounded_rectangle([pad, pad, S - 1 - pad, S - 1 - pad], radius=int(radius * 0.75),
                            outline=(200, 169, 106, 110), width=max(2, int(S * 0.004)))
    cx = cy = S / 2
    r = S * star_ratio
    w = max(3, int(S * 0.017))
    for off in (45, 0):
        pts = square_points(cx, cy, r, off)
        d.line(pts + [pts[0]], fill=GOLD, width=w, joint='curve')
    dot = S * 0.028
    d.ellipse([cx - dot, cy - dot, cx + dot, cy + dot], fill=GOLD)
    return img.resize((size, size), Image.LANCZOS)

for size, ratio, border in ((192, 0.30, True), (512, 0.30, True), (180, 0.30, True)):
    draw_icon(size, ratio, border).save(os.path.join(OUT, f'icon-{size}.png'))
draw_icon(512, 0.22, border=False).save(os.path.join(OUT, 'icon-maskable-512.png'))

svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect width="64" height="64" rx="14" fill="#07130F"/>
  <g fill="none" stroke="#C8A96A" stroke-width="1.4" stroke-linejoin="round">
    <path d="M32 6 58 32 32 58 6 32Z"/>
    <path d="M14.2 14.2 49.8 49.8M49.8 14.2 14.2 49.8" transform="rotate(45 32 32)"/>
  </g>
  <circle cx="32" cy="32" r="2.1" fill="#C8A96A"/>
</svg>
'''
open(os.path.join(ROOT, 'public', 'favicon.svg'), 'w', encoding='utf-8').write(svg)
print('icons written:', sorted(os.listdir(OUT)))
