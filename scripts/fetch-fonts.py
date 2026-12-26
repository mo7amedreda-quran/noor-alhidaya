#!/usr/bin/env python3
"""ينزّل خطوط المشروع (woff2) محليًا ويولّد src/styles/fonts.css.
الخطوط: Noto Kufi Arabic (عناوين) + Noto Naskh Arabic (نصوص) + Amiri Quran (نص المصحف).
تشغيل: python3 scripts/fetch-fonts.py
"""
import json, os, re, urllib.request

UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36'}
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'src', 'assets', 'fonts')
CSS = os.path.join(ROOT, 'src', 'styles', 'fonts.css')

FAMILIES = [
    ('noto-kufi-arabic', 'Noto+Kufi+Arabic:wght@500;700'),
    ('noto-naskh-arabic', 'Noto+Naskh+Arabic:wght@400;500;600'),
    ('amiri-quran', 'Amiri+Quran'),
]
KEEP = ('arabic', 'latin')

os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT):
    os.remove(os.path.join(OUT, f))

blocks = []
for slug, query in FAMILIES:
    css = urllib.request.urlopen(
        urllib.request.Request(f'https://fonts.googleapis.com/css2?family={query}&display=swap', headers=UA),
        timeout=30).read().decode('utf-8')
    for subset, block in re.findall(r'/\*\s*([^*]+?)\s*\*/\s*(@font-face\s*\{.*?\})', css, re.S):
        subset = subset.strip()
        if subset not in KEEP:
            continue
        family = re.search(r"font-family:\s*'([^']+)'", block).group(1)
        weight = (re.search(r'font-weight:\s*([0-9]+)', block) or [None, '400'])[1]
        urange = re.search(r'unicode-range:\s*([^;]+);', block)
        url = re.search(r'url\((https://[^)]+\.woff2)\)', block).group(1)
        name = f'{slug}-{weight}-{subset}.woff2'
        data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30).read()
        open(os.path.join(OUT, name), 'wb').write(data)
        blocks.append((family, weight, subset, name, urange.group(1).strip() if urange else None, len(data)))

lines = ['/* خطوط محلية (woff2) — مولّدة بـ scripts/fetch-fonts.py. لا تُعدّل يدويًا. */']
for family, weight, subset, name, urange, _ in blocks:
    lines.append('@font-face {')
    lines.append(f"  font-family: '{family}';")
    lines.append('  font-style: normal;')
    lines.append(f'  font-weight: {weight};')
    lines.append('  font-display: swap;')
    lines.append(f"  src: url('../assets/fonts/{name}') format('woff2');")
    if urange:
        lines.append(f'  unicode-range: {urange};')
    lines.append('}')
open(CSS, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')

print(len(blocks), 'faces')
for b in blocks:
    print(b[0], b[1], b[2], round(b[5] / 1024, 1), 'KB')
