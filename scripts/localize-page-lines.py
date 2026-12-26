#!/usr/bin/env python3
"""يعيد كتابة ملفات تخطيط الصفحات بنص المصحف المحلي فقط.

بيانات الأسطر (أي كلمة في أي سطر) تأتي من Quran.com API، لكن نصهم لا يُخزَّن
ولا يُنشر: نطابق كلماتهم بكلمات نصنا العثماني المحلي (alquran.cloud) ونكتب
ملفات الصفحات بنصنا. الناتج لا يحتوي حرفًا واحدًا من نصهم.
"""
import difflib
import glob
import json
import re
import sys

DIACRITICS = re.compile(r'[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF]')
TATWEEL = re.compile('\u0640')
STANDALONE = set('ۖۗۘۙۚۛۜ۝۞۩؞')

def norm(word):
    w = DIACRITICS.sub('', word).replace('\u0640', '')
    w = re.sub(r'[\u0622\u0623\u0625\u0671]', '\u0627', w)
    w = w.replace('\u0649', '\u064A').replace('\u0629', '\u0647')
    return w.strip()

local = {}
for path in sorted(glob.glob('public/data/quran/surah-*.json')):
    data = json.load(open(path, encoding='utf-8'))
    for ayah in data['ayahs']:
        local[(data['number'], ayah['n'])] = ayah['text'].split()

stats = {'pages': 0, 'ayat': 0, 'unmatched_their': 0, 'unmatched_mine': 0, 'bad_ayat': []}

for path in sorted(glob.glob('public/data/quran/pages/*.json')):
    page = json.load(open(path, encoding='utf-8'))
    sequence = []
    for surah, first, last in page['r']:
        for ayah in range(first, last + 1):
            sequence.append((surah, ayah))

    # كلماتهم بالترتيب، مقسّمة على الآيات بعلامات النهاية
    groups = []
    current = []
    ayah_index = 0
    for line, tokens in page['lines']:
        for token in tokens:
            if token.startswith('@'):
                if ayah_index < len(sequence):
                    groups.append((sequence[ayah_index], current))
                    ayah_index += 1
                current = []
            else:
                current.append((token, line))
    if current and ayah_index < len(sequence):
        groups.append((sequence[ayah_index], current))

    if ayah_index != len(sequence):
        print('WARN page', page['p'], 'ayat', ayah_index, 'expected', len(sequence), file=sys.stderr)

    # مطابقة كلماتهم بكلماتنا داخل كل آية
    out_lines = {line: [] for line in range(1, 16)}
    end_line = {}
    for (surah, ayah), their in groups:
        mine = local.get((surah, ayah), [])
        a = [norm(t) for t, _ in their]
        b = [norm(w) for w in mine]
        matcher = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
        line_of_mine = [None] * len(mine)
        last_line = their[0][1] if their else 1
        for tag, i1, i2, j1, j2 in matcher.get_opcodes():
            if tag == 'equal':
                for offset in range(i2 - i1):
                    line_of_mine[j1 + offset] = their[i1 + offset][1]
                    last_line = their[i1 + offset][1]
            else:
                stats['unmatched_their'] += i2 - i1
                stats['unmatched_mine'] += j2 - j1
                # الكلمة غير المطابقة (غالبًا علامة وقف) تلزم السطر السابق
                anchor = last_line if i1 > 0 or j1 > 0 else (their[0][1] if their else 1)
                for index in range(j1, j2):
                    line_of_mine[index] = anchor
        last = their[-1][1] if their else 1
        previous = None
        for index, line in enumerate(line_of_mine):
            if line is None:
                line = previous if previous is not None else last
            line_of_mine[index] = line
            previous = line
        for word, line in zip(mine, line_of_mine):
            out_lines[line].append(word)
        # علامة نهاية الآية تُوضع بعد آخر كلمة فيها بالظبط
        marker_line = line_of_mine[-1] if line_of_mine else (their[-1][1] if their else 1)
        out_lines[marker_line].append('@' + str(ayah))
        stats['ayat'] += 1

    # بناء الأسطر: كلماتنا + علامة نهاية الآية في آخر سطر منها
    lines = []
    for line in sorted(out_lines):
        tokens = list(out_lines[line])
        if tokens:
            lines.append([line, tokens])
    page['lines'] = lines
    json.dump(page, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    stats['pages'] += 1

print(json.dumps(stats, ensure_ascii=False))
