# طبقة البيانات

كل المحتوى محلي: ملفات JSON في `public/data` تُقرأ عبر دوال `src/data/*.ts`.
لا يوجد أي طلب إلى API خارجي وقت التشغيل (التلاوات فقط تُبثّ من CDN).

## المسار

```
public/data/
  quran/surahs.json        فهرس ١١٤ سورة
  quran/surah-001.json …   نص كل سورة (١١٤ ملفًا)
  quran/search-index.json  فهرس البحث (٦٢٣٦ آية)
  quran/ayah-of-day.json   مراجع آيات «آية اليوم»
  tafsir/tafsir-001.json … تفسير الميسر لكل سورة
  adhkar/adhkar.json       الأذكار والأدعية
```

## الأشكال

```ts
// quran/surahs.json — SurahMeta[]
{ number: 2, name: "سُورَةُ البَقَرَةِ", nameClean: "البقرة", englishName: "Al-Baqara",
  englishNameTranslation: "The Cow", revelationType: "Medinan", numberOfAyahs: 286, startGlobal: 8 }

// quran/surah-002.json — Surah
{ number: 2, name: "سُورَةُ البَقَرَةِ", nameClean: "البقرة", englishName: "Al-Baqara",
  revelationType: "Medinan", numberOfAyahs: 286, basmala: true,
  ayahs: [{ n: 1, global: 8, text: "الٓمٓ", juz: 1, page: 2, sajda: false }] }
// ملاحظات: text بالتشكيل الكامل كما في المصدر. global هو رقم الآية في المصحف (1..6236)
// وهو المستخدم في رابط التلاوة. البسملة مفصولة عن الآية الأولى وتُعرض كترويسة عند basmala: true.

// tafsir/tafsir-002.json — TafsirSurah
{ number: 2, source: "تفسير الميسر — مجمع الملك فهد لطباعة المصحف الشريف",
  ayahs: [{ n: 1, text: "..." }] }

// quran/search-index.json — { s: number; a: number; t: string }[]

// adhkar/adhkar.json — AdhkarData
{ meta: { generatedAt, sources: [{ name, note }] },
  categories: [{ id: "morning-evening", title: "أذكار الصباح والمساء",
    items: [{ id, text, count, reference, virtue?, part? }] }] }
```

## الدوال

| الدالة | ترجع |
| --- | --- |
| `getSurahList()` | `SurahMeta[]` |
| `getSurah(n)` | `Surah` |
| `getSurahMeta(n)` | `SurahMeta \| undefined` |
| `getAyahByRef(s, a)` | `{ surah, ayah } \| null` |
| `searchAyat(q, limit)` | `AyahSearchHit[]` (يتجاهل التشكيل وصور الألف) |
| `getAyahOfDay(date?)` | `{ surah, ayah } \| null` |
| `getTafsir(n)` / `getTafsirForAyah(s, a)` | `TafsirSurah` / `string \| null` |
| `getAdhkar()` / `getAdhkarCategory(id)` / `getDhikrOfDay()` | بيانات الأذكار |
| `ayahAudioUrl(reciterId, globalAyah)` | رابط mp3 من `cdn.islamic.network` |

## إعادة التوليد

`python3 scripts/prepare-data.py` — ينزّل/يقرأ المصادر ويبني كل ما فوق (يتطلب ملفات المصدر في `/tmp`،
وهي مذكورة في أعلى السكربت). لا تعدّل ملفات JSON يدويًا.

## المصادر وحقوق الاستخدام

- **نص المصحف**: النص العثماني (quran-uthmani) عبر alquran.cloud، وأصله من مشروع تنزيل (tanzil.net).
- **التفسير**: تفسير الميسر — مجمع الملك فهد لطباعة المصحف الشريف (ar.muyassar).
- **الأذكار**: حصن المسلم — سعيد بن علي بن وهف القحطاني (hisnmuslim.com وHisnElMuslim JSON، MIT)،
  وأذكار الصباح والمساء من Morning-And-Evening-Adhkar-DB (مصادرها من حصن المسلم).
- **الأدعية القرآنية**: مستخرجة آليًا من نص المصحف (كل آية تبدأ بـ«رب…»)، بلا أي إضافة بشرية.
- **التلاوات**: cdn.islamic.network (تلاوة آية بآية).
- **الإذاعة**: qurango.net.
