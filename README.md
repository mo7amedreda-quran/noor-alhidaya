# نور الهداية

منصة عربية للقرآن الكريم وتفسيره والأذكار — React + Vite + Tailwind + مكوّنات shadcn/ui،
عربية RTL بالكامل، وضع ليلي/نهاري، بلا حسابات ولا إعلانات.

## التشغيل

```bash
npm install
npm run dev      # تطوير
npm run build    # بناء إنتاجي (tsc + vite)
npm run preview  # معاينة البناء
```

## البنية

```
src/
  design/design-system.md   نظام التصميم (اقرأه قبل أي واجهة)
  styles/tokens.css         رموز الألوان والخطوط (متغيرات CSS)
  styles/fonts.css          خطوط محلية مولّدة بـ scripts/fetch-fonts.py
  data/                     طبقة البيانات + README يشرح شكل كل ملف
  components/ui             Button, Card, Input, Badge, Separator, Skeleton, Progress
  components/layout         Container, Header, Nav, Footer, SectionTitle, Placeholder
  components/shared         TasbihCounter
  components/home           Intro, AyahOfDay, TodayAside, HeartState, SearchBand, SectionsIndex
  pages/                    صفحة لكل قسم (الفارغة تستخدم Placeholder)
  routes.tsx                مصدر الحقيقة الوحيد للمسارات
public/
  data/                     JSON المحتوى (مصحف، تفسير، أذكار)
  icons/, favicon.svg, manifest.webmanifest, sw.js
scripts/
  prepare-data.py           بناء بيانات المصحف والتفسير والأذكار
  fetch-fonts.py            تنزيل الخطوط وتوليد fonts.css
  make-icons.py             توليد أيقونات PWA
  shoot*.mjs, probe*.mjs    لقطات وفحص آلي بـ Playwright
CONTRACT.md                 قواعد الكتابة للبوتات (إلزامية)
```

## الحالة

- ✅ الأساس: الثيم، الخطوط، المكوّنات، الراوتر، PWA (manifest + service worker)، المسبحة.
- ✅ البيانات: ١١٤ سورة (٦٢٣٦ آية) + التفسير الميسر + ١٥٣ ذكرًا ودعاءً.
- ✅ الصفحة الرئيسية كاملة.
- ⏳ باقي الصفحات: Placeholder جاهز للبناء فوقه.
- ⏳ مؤجّل: خطة الختمة، مشاركة الآية كصورة، وضع الحفظ، صدقة على روح (خدمات ومكوّنات).

## النشر

لم يُنشر شيء. النشر على GitHub Pages يحتاج موافقة صاحب المشروع أولًا (`base: './'` جاهز لذلك).
