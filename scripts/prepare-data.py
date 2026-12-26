#!/usr/bin/env python3
"""يبني طبقة البيانات المحلية (JSON) للمشروع من مصادر منزّلة مسبقًا في /tmp.
تشغيل: python3 scripts/prepare-data.py
المخرجات: public/data/quran/*, public/data/tafsir/*, public/data/adhkar/adhkar.json
"""
import json, os, re, unicodedata, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_QURAN = os.path.join(ROOT, 'public', 'data', 'quran')
OUT_TAFSIR = os.path.join(ROOT, 'public', 'data', 'tafsir')
OUT_ADHKAR = os.path.join(ROOT, 'public', 'data', 'adhkar')
for d in (OUT_QURAN, OUT_TAFSIR, OUT_ADHKAR):
    os.makedirs(d, exist_ok=True)

SRC_QURAN = '/tmp/quran.json'
SRC_TAFSIR = '/tmp/tafsir.json'
SRC_HISN_ASLAM = '/tmp/asellam_hisn.json'
SRC_HISN_API = '/tmp/hisn.json'
SRC_MORNING = '/tmp/adhkar_morning.json'

BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ'
DIAC = re.compile(r'[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF]')

def clean_name(s: str) -> str:
    s = s.replace('\u0627\u0653', 'آ').replace('\u0648\u0654', 'ؤ').replace('\u064a\u0654', 'ئ')
    s = DIAC.sub('', s).replace('ٱ', 'ا').replace('ـ', '')
    return re.sub(r'^سورة\s+', '', s).strip()

def strip_diac(s: str) -> str:
    s = DIAC.sub('', s)
    s = s.replace('ٱ', 'ا').replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا')
    return s.replace('ـ', '').strip()


def strip_basmala(text: str) -> str:
    """يفصل البسملة المدموجة في أول آية (يفعلها مصدر النص) بدون المساس بالآية نفسها."""
    target = 'بسم الله الرحمن الرحيم'
    acc = []
    for i, ch in enumerate(text):
        d = strip_diac(ch) or (' ' if ch.isspace() else '')
        if d == ' ' and (not acc or acc[-1] == ' '):
            continue
        acc.append(d)
        cur = ''.join(acc)
        if cur == target:
            return re.sub(r'^[\s\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF]+', '', text[i + 1:])
        if not target.startswith(cur):
            return text
    return text

quran = json.load(open(SRC_QURAN, encoding='utf-8-sig'))['data']['surahs']
tafsir = json.load(open(SRC_TAFSIR, encoding='utf-8-sig'))['data']['surahs']
assert len(quran) == 114 and len(tafsir) == 114

meta = []
total = 0
index = []          # فهرس البحث: {s,a,t}
for s in quran:
    n = s['number']
    ayahs = s['ayahs']
    has_basmala = n not in (1, 9)
    out_ayahs = []
    for a in ayahs:
        text = a['text'].replace('\ufeff', '').strip()
        if has_basmala and a['numberInSurah'] == 1:
            text = strip_basmala(text)
        out_ayahs.append({
            'n': a['numberInSurah'],
            'global': a['number'],
            'text': text,
            'juz': a['juz'],
            'page': a['page'],
            'sajda': bool(a['sajda']),
        })
        index.append({'s': n, 'a': a['numberInSurah'], 't': text})
    payload = {
        'number': n,
        'name': s['name'],
        'nameClean': clean_name(s['name']),
        'englishName': s['englishName'],
        'revelationType': s['revelationType'],
        'numberOfAyahs': len(ayahs),
        'basmala': has_basmala,
        'ayahs': out_ayahs,
    }
    json.dump(payload, open(os.path.join(OUT_QURAN, f'surah-{n:03d}.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, separators=(',', ':'))
    t = tafsir[n - 1]
    tpayload = {
        'number': n,
        'source': 'تفسير الميسر — مجمع الملك فهد لطباعة المصحف الشريف',
        'ayahs': [{'n': a['numberInSurah'], 'text': a['text'].strip()} for a in t['ayahs']],
    }
    json.dump(tpayload, open(os.path.join(OUT_TAFSIR, f'tafsir-{n:03d}.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, separators=(',', ':'))
    meta.append({
        'number': n,
        'name': s['name'],
        'nameClean': payload['nameClean'],
        'englishName': s['englishName'],
        'englishNameTranslation': s['englishNameTranslation'],
        'revelationType': s['revelationType'],
        'numberOfAyahs': len(ayahs),
        'startGlobal': ayahs[0]['number'],
    })
    total += len(ayahs)

json.dump(meta, open(os.path.join(OUT_QURAN, 'surahs.json'), 'w', encoding='utf-8'),
          ensure_ascii=False, separators=(',', ':'))
json.dump(index, open(os.path.join(OUT_QURAN, 'search-index.json'), 'w', encoding='utf-8'),
          ensure_ascii=False, separators=(',', ':'))
# تحقّق: لا تبدأ أول آية في أي سورة (غير الفاتحة) ببسملة متبقية
bad = [m['number'] for m in meta if m['number'] not in (1, 9)
       and strip_diac(json.load(open(os.path.join(OUT_QURAN, f'surah-{m["number"]:03d}.json'), encoding='utf-8'))['ayahs'][0]['text']).startswith('بسم الله')]
assert not bad, f'basmala left in: {bad}'
print(f'quran: {len(meta)} surahs, {total} ayahs, index {len(index)}')

# ---------- آيات "آية اليوم" ----------
AYAH_OF_DAY = [
    (2, 152), (2, 186), (2, 216), (2, 255), (3, 139), (3, 159), (3, 173),
    (6, 17), (13, 11), (13, 28), (14, 7), (16, 97), (20, 114), (29, 69),
    (39, 53), (40, 60), (49, 13), (65, 3), (94, 5), (103, 3), (2, 286),
    (17, 82), (25, 74), (33, 3), (41, 30), (57, 4), (64, 11), (21, 87),
]
lookup = {(e['s'], e['a']): e['t'] for e in index}
missing = [r for r in AYAH_OF_DAY if r not in lookup]
assert not missing, f'refs not found: {missing}'
for r in AYAH_OF_DAY:
    assert lookup[r], r
print('ayah-of-day refs ok:', len(AYAH_OF_DAY))

# ---------- الأذكار ----------
hisn = json.load(open(SRC_HISN_ASLAM, encoding='utf-8-sig'))
api_index = json.load(open(SRC_HISN_API, encoding='utf-8-sig'))['العربية']
api_by_norm = {strip_diac(d['TITLE']): d['ID'] for d in api_index}
keys = list(hisn.keys())
hisn_norm = {strip_diac(k): k for k in keys}
print('asellam doors:', len(keys), '| api doors:', len(api_index))

def door(key_idx):
    k = keys[key_idx]
    return hisn[k]

def items_from_keys(idxs, prefix):
    out = []
    for i in idxs:
        k = keys[i]
        for j, a in enumerate(hisn[k]['Adhkar'], 1):
            out.append({
                'id': f'{prefix}-{i+1}-{j}',
                'text': a['Text'].strip(),
                'count': int(a.get('Count') or 1),
                'reference': (a.get('Reference') or '').strip(),
            })
    return out

# استخدم ترتيب مفاتيح asellam (يطابق ترتيب أبواب حصن المسلم)
def find_key(words):
    for i, k in enumerate(keys):
        nk = strip_diac(k)
        if all(strip_diac(w) in nk for w in words):
            return i
    raise SystemExit('door not found: %r' % (words,))

prayer_idx = [find_key(['دعاء', 'الاستفتاح']), find_key(['دعاء', 'الركوع']),
              find_key(['الرفع', 'من', 'الركوع']), find_key(['دعاء', 'السجود']),
              find_key(['بين', 'السجدتين']), find_key(['التشهد']),
              find_key(['الصلاة', 'على', 'النبي']), find_key(['بعد', 'التشهد']),
              find_key(['بعد', 'السلام'])]
sleep_idx = [find_key(['النوم']), find_key(['تقلب']), find_key(['الفزع']), find_key(['الرؤيا']),
             find_key(['الاستيقاظ'])]
sunnah_idx = [find_key(['الهم', 'والحزن']), find_key(['الكرب']), find_key(['قضاء', 'الدين']),
              find_key(['استصعب']), find_key(['أذنب']), find_key(['الغضب']),
              find_key(['السفر']), find_key(['وجعا']), find_key(['الاستغفار'])]

morning_src = json.load(open(SRC_MORNING, encoding='utf-8-sig'))
morning_items = []
for i, a in enumerate(morning_src, 1):
    morning_items.append({
        'id': f'morning-{i}',
        'text': a['content'].strip(),
        'count': int(a.get('count') or 1),
        'reference': (a.get('source') or '').strip(),
        'virtue': (a.get('fadl') or '').strip() or None,
        'part': {0: 'both', 1: 'morning', 2: 'evening'}.get(a.get('type'), 'both'),
    })

# أدعية من القرآن: كل آية تبدأ بـ(رب...) وتكون قصيرة — مستخرجة آليًا من نص المصحف
quran_duas = []
for e in index:
    t = e['t'].strip()
    n = strip_diac(t)
    if not (n.startswith('رب ') or n.startswith('ربنا')):
        continue
    if len(t) > 320:
        continue
    surah_meta = meta[e['s'] - 1]
    quran_duas.append({
        'id': f'qdua-{e["s"]}-{e["a"]}',
        'text': t,
        'count': 1,
        'reference': f'سورة {surah_meta["nameClean"]} — الآية {e["a"]}',
        'surah': e['s'],
        'ayah': e['a'],
    })
quran_duas = quran_duas[:40]

adhkar = {
    'meta': {
        'generatedAt': datetime.date.today().isoformat(),
        'sources': [
            {'name': 'حصن المسلم', 'author': 'سعيد بن علي بن وهف القحطاني',
             'note': 'النصوص والحواشي من نسخة حصن المسلم (hisnmuslim.com / HisnElMuslim JSON, MIT)'},
            {'name': 'أذكار الصباح والمساء', 'note': 'قاعدة بيانات Morning-And-Evening-Adhkar-DB (مصادرها من حصن المسلم)'},
            {'name': 'القرآن الكريم', 'note': 'الأدعية القرآنية مستخرجة آليًا من نص المصحف (quran-uthmani)'},
        ],
    },
    'categories': [
        {'id': 'morning-evening', 'title': 'أذكار الصباح والمساء', 'items': morning_items},
        {'id': 'prayer', 'title': 'أذكار الصلاة', 'items': items_from_keys(prayer_idx, 'prayer')},
        {'id': 'sleep', 'title': 'أذكار النوم والاستيقاظ', 'items': items_from_keys(sleep_idx, 'sleep')},
        {'id': 'quran-duas', 'title': 'أدعية من القرآن', 'items': quran_duas},
        {'id': 'sunnah-duas', 'title': 'أدعية من السنة', 'items': items_from_keys(sunnah_idx, 'sunnah')},
        {'id': 'tasbih', 'title': 'التسبيح والتحميد',
         'items': items_from_keys([find_key(['فضل', 'التسبيح']), find_key(['كيف', 'كان', 'النبي', 'يسبح'])], 'tasbih')},
    ],
}
for c in adhkar['categories']:
    print(c['id'], len(c['items']))
json.dump(adhkar, open(os.path.join(OUT_ADHKAR, 'adhkar.json'), 'w', encoding='utf-8'),
          ensure_ascii=False, indent=1)

json.dump([{'surah': s, 'ayah': a} for s, a in AYAH_OF_DAY],
          open(os.path.join(OUT_QURAN, 'ayah-of-day.json'), 'w', encoding='utf-8'),
          ensure_ascii=False, separators=(',', ':'))

sizes = {}
for root, _, files in os.walk(os.path.join(ROOT, 'public', 'data')):
    for f in files:
        p = os.path.join(root, f)
        sizes[os.path.relpath(p, ROOT)] = os.path.getsize(p)
print('files:', len(sizes), 'total MB:', round(sum(sizes.values()) / 1e6, 2))
