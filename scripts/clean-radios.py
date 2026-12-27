"""تنظيف بيانات الإذاعة: إزالة رموز الأسماء، تصنيف المحطات، وتمييز النسخ المكررة
بروايتها **كما هي مكتوبة في رابط المحطة نفسه** (لا تخمين)."""
import json, re

path = 'public/data/audio/radios.json'
data = json.load(open(path))

NON_QURAN = re.compile(
    r'ترجمة|فتاوى|فتوي|تفسير|أذكار|اذكار|سيرة|قصص|صحيح|رياض|مختصر|تكبيرات|رقية|الرقية'
    r'|فضل|شمائل|اختيارات|في ظلال|تلاوات خاشعة|العامة|متنوعة'
)

RIWAYA = [
    ('ibn_thakwan', 'ابن ذكوان عن ابن عمرو'),
    ('aldori', 'الدوري'),
    ('aldorai', 'الدوري'),
    ('warsh', 'ورش'),
    ('qalon', 'قالون'),
    ('assosi', 'السوسي'),
    ('shur', 'شعبة'),
    ('mojawwad', 'مجوّد'),
    ('mjwwad', 'مجوّد'),
]

def clean_name(name):
    name = name.replace('*', ' ')
    name = re.sub(r'[-–—]{2,}', ' ', name)
    name = re.sub(r'^\s*[-–—]\s*|\s*[-–—]\s*$', '', name)
    name = re.sub(r'\s+', ' ', name).strip()
    return name

for radio in data['radios']:
    radio['name'] = clean_name(radio['name'])
    radio['kind'] = 'other' if NON_QURAN.search(radio['name']) else 'quran'

# تمييز المكرر: نضيف الرواية لو الرابط بيقولها، وإلا نضيف «بث آخر» بصراحة
seen = {}
for radio in data['radios']:
    key = radio['name']
    seen.setdefault(key, []).append(radio)

for name, group in seen.items():
    if len(group) < 2:
        continue
    used = set()
    for radio in group:
        slug = radio['url'].rsplit('/', 1)[-1].lower()
        label = next((text for token, text in RIWAYA if token in slug), None)
        if label and label not in used:
            radio['name'] = f'{name} — {label}'
            used.add(label)
        else:
            radio['name'] = f'{name} — نسخة أخرى'

data['cleanedAt'] = '2026-12-27'
json.dump(data, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))

quran = [r for r in data['radios'] if r['kind'] == 'quran']
other = [r for r in data['radios'] if r['kind'] == 'other']
print('total', len(data['radios']), 'quran', len(quran), 'other', len(other))
print('sample quran:', [r['name'] for r in quran[:3]])
print('sample other:', [r['name'] for r in other[:6]])
print('dups left:', [r['name'] for r in data['radios'] if r['name'].endswith('بث آخر')][:6])
