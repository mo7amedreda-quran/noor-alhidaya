# النشر على Cloudflare Pages — خطوات جاهزة

البناء الجاهز: `/downloads/noor-alhidayah/dist` (Vite، base = `/noor-alhidaya/`).

## المطلوب من صاحب الحساب (واحد من اتنين)
1. **توكن API**: Cloudflare Dashboard → My Profile → API Tokens → Create Token
   بصلاحية `Account: Cloudflare Pages: Edit`. يتسلم كـ secret (مش في الشات).
2. أو ربط الريبو من Dashboard: Workers & Pages → Create → Pages → Connect to Git →
   اختيار ريبو `noor-alhidaya`، الفرع `gh-pages`، Build command: لا شيء،
   Output directory: `/` (الفرع نفسه فيه البناء).

## بعد وصول التوكن (أمر واحد)
```bash
export CLOUDFLARE_API_TOKEN=***
export CLOUDFLARE_ACCOUNT_ID=***      # من Dashboard → Workers & Pages
npx wrangler@latest pages project create noor-alhidaya --production-branch=main
npx wrangler@latest pages deploy dist --project-name=noor-alhidaya --branch=main
```

## ملاحظات مهمة
- **base path**: البناء الحالي مضبوط على `/noor-alhidaya/` لأن GitHub Pages كان مشروعًا فرعيًا.
  على Cloudflare Pages الموقع على الجذر، فلازم بناء بـ base = `/`:
  `npm run build -- --base=/` أو تعديل `vite.config.ts` وقت النشر.
  كمان سكربت تحويل المسارات في `index.html` مش هيلزم على الجذر (بيتحقق من عدد المقاطع).
- **الروابط القديمة**: أي لينك قديم على github.io هيتوقف؛ نحتاج نبلّغ صاحب الموقع باللينك الجديد.
- **التحقق بعد النشر**: نفس الفحوص: ٢٤ كليك، axe ٣٠ زوج، والبنود المفتوحة.
