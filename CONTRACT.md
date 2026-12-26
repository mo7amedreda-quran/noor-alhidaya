# عقد العمل للبوتات — نور الهداية

اقرأ هذا الملف قبل كتابة أي مكوّن. الهدف: أن يدمج عملك دون أن يكسر شيئًا، وأن يبقى الشكل واحدًا.

## 1. الحزمة التقنية (لا استثناءات)

React 18 + TypeScript + Vite + Tailwind CSS 3 + مكوّنات على نمط shadcn/ui في `src/components/ui`.
- **ممنوع** أي مكتبة واجهة جديدة (motion, framer, MUI, Bootstrap, Chakra, styled-components…).
  الأيقونات من `lucide-react` فقط، والخطوط من `src/styles/fonts.css` فقط.
- **ممنوع** `fetch` أو `axios` أو أي طلب شبكة داخل مكوّن. البيانات من `src/data` فقط.
- **ممنوع** `styled` أو ملف CSS جديد. Tailwind + متغيرات الثيم فقط.
- **ممنوع** تعديل `src/styles/tokens.css` أو `tailwind.config.js`. أي لون أو مسافة تحتاجها موجودة
  بالفعل؛ إن لم توجد، اطلبها في تقريرك ولا تخترع قيمة جديدة.
- **ممنوع** `rounded-[2rem]` و`shadow-sm`/`shadow-md` على كل عنصر و`font-serif`. اقرأ
  `src/design/design-system.md` والتزم به: نصف قطر `rounded-lg`، ظل فقط للعناصر العائمة.

## 2. الاتجاه (RTL)

- استخدم `ms-* me-* ps-* pe-* start-* end-* text-start text-end`. لا `ml/mr/pl/pr/left/right`.
- الأيقونات الاتجاهية (سهم، chevron) تُقلب بـ `rtl:rotate-180` أو `rtl:-scale-x-100` عند الحاجة.
- لا تباعد حروف على نص عربي (`tracking-*` ممنوع مع العربية).

## 3. البيانات

- كل المحتوى من `src/data`:
  - `getSurahList()`, `getSurah(n)`, `getAyahByRef(s, a)`, `searchAyat(q)`, `getAyahOfDay()`
  - `getTafsir(n)`, `getTafsirForAyah(s, a)`
  - `getAdhkar()`, `getAdhkarCategory(id)`, `getDhikrOfDay()`
  - `RECITERS`, `ayahAudioUrl(reciter, globalAyah)`, `RADIO_STATIONS`
  - `SOURCES` لنصوص الإسناد
- **ممنوع** كتابة أي نص قرآني أو حديث أو ذكر من الذاكرة. النص يُقرأ من البيانات فقط.
- **ممنوع** اختراع تخريج أو درجة حديث أو نسبة قول لعالم. المصدر يُعرض كما هو في البيانات.
- **ممنوع** إزالة التشكيل من النص المنقول.
- إن لم يوجد المصدر: اعرض القسم فارغًا برسالة صريحة، ولا تملأه بتقدير.

## 4. الحالة والتخزين

- `src/lib/storage.ts` فقط: `getLastRead/setLastRead`, `getFavorites/toggleFavorite`,
  `useLastRead()`, `useFavorites()`, `useStoredValue(key, fallback)`.
- مفاتيح التخزين تبدأ بـ `noor:` — لا تخترع مفتاحًا خارج هذا النمط.
- لا حسابات، لا تسجيل دخول، لا إرسال بيانات المستخدم إلى أي خادم.

## 5. المسارات والصفحات

- أضف صفحتك في `src/routes.tsx` فقط (`ALL_ROUTES`)، وحدّد `inNav`/`inFooter`.
- استخدم `<Link to="...">` من `react-router-dom`. الراوتر `HashRouter` (روابط GitHub Pages آمنة).
- الصفحات الفارغة تستخدم `src/components/layout/Placeholder.tsx`؛ استبدل محتواه دون تغيير المسار.
- المسارات الفرعية القائمة: `/quran/:surah?ayah=N`، `/tafsir?surah=S&ayah=N`.

## 6. المكوّنات الجاهزة (استخدمها ولا تعِد بناءها)

- التخطيط: `Container`, `SectionTitle`, `Placeholder`, `Header`, `Footer`, `Nav`.
- الواجهة: `Button`, `Card`, `Input`, `Badge`, `Separator`, `Skeleton`, `Progress`.
- المشتركة: `TasbihCounter` (في الهيدر)، `HeartState` (حالة القلب)، `AyahOfDay`, `TodayAside`,
  `SearchBand`, `SectionsIndex`.
- الأنماط: `.ayah-text`, `.ayah-text-sm`, `.eyebrow`, `.rule-gold`, `.link-quiet`, `.focus-quiet`, `.enter`.

## 7. الوصول (a11y) — شرط قبول

- لكل زر أيقوني `aria-label`. لكل حقل `label` أو `aria-label`.
- حالة التحميل `aria-busy`/`aria-live`، والأخطاء نص واضح لا لون فقط.
- تباين النص ≥ 4.5:1. لا تنقل معلومة باللون وحده.
- الصور الزخرفية `alt=""` و`aria-hidden`.

## 8. قواعد الكتابة

- تعليقات الكود بالعربية القصيرة عند الحاجة فقط. أسماء المتغيّرات بالإنجليزية.
- لا `any` جديد. لا `console.log` في الكود النهائي.
- قبل التسليم: `npm run build` يعدي، و`node scripts/test-a11y.mjs` بلا مخالفات جديدة.

## 9. ممنوعات النشر

- لا `deploy` ولا `git push` ولا نشر على الإنترنت. صاحب المشروع يوافق أولًا.
- لا مفاتيح API ولا كلمات سر في الكود (ولا في ملفات `.env` مرفوعة).
