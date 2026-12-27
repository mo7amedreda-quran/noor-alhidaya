import { Container } from '@/components/layout/Container'
import { ATTRIBUTIONS } from '@/data/sources'

/** صفحة المصادر: كل محتوى الموقع ومنشؤه وإصداره وترخيصه — شرط للنشر الأمين. */
export default function Sources() {
  return (
    <Container>
      <header className="enter max-w-[62ch] pt-12 sm:pt-16">
        <p className="eyebrow">الإسناد والتراخيص</p>
        <h1 className="mt-4 page-title">المصادر والتراخيص</h1>
        <p className="mt-3 text-[13px] leading-7 text-muted-foreground">
          يعتمد «نور الهداية» على مصادر موثوقة، وننسب كل محتوى إلى مصدره وناشره احترامًا لحقوق أصحابه،
          ونلتزم بشروط كل مصدر كما هي منشورة لديه.
        </p>
      </header>

      <ul className="mt-8 flex flex-col gap-3">
        {ATTRIBUTIONS.map((item) => (
          <li key={item.name} className="surface p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-[17px] font-bold">{item.name}</h2>
              <span className="text-[11px] text-muted-foreground">{item.version}</span>
            </div>
            <dl className="mt-3 grid gap-1.5 text-[12px] leading-6 text-muted-foreground sm:grid-cols-[7rem_1fr]">
              <dt className="text-foreground/70">المصدر</dt>
              <dd>{item.source}</dd>
              <dt className="text-foreground/70">الناشر</dt>
              <dd>{item.publisher}</dd>
              <dt className="text-foreground/70">الترخيص</dt>
              <dd>{item.license}</dd>
              <dt className="text-foreground/70">سطر النسبة</dt>
              <dd className="text-foreground/85">«{item.credit}»</dd>
            </dl>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
              <a
                href={item.url}
                target="_blank"
                rel="noreferrer noopener"
                className="focus-quiet inline-flex min-h-11 items-center text-[12px] text-primary underline underline-offset-4"
              >
                موقع المصدر
              </a>
              {item.licenseUrl ? (
                <a
                  href={item.licenseUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="focus-quiet inline-flex min-h-11 items-center text-[12px] text-primary underline underline-offset-4"
                >
                  نص الرخصة
                </a>
              ) : null}
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-8 max-w-[62ch] text-[12px] leading-6 text-muted-foreground">
        في تفسير ابن كثير تُخفى في العرض علامات التحقيق ورموز النسخ (¬ … ¥ و(ك) و(ن) و(ز)…) لأن معناها
        في نسخ المخطوط لا يخص القارئ؛ والنص نفسه لم يُعدَّل في قاعدة البيانات، والتعديل في العرض فقط.
        ولا تُعرض إعلانات على صفحات التفسير، ولا يُعدَّل نص أي مصدر. عند صدور إصدار جديد من أي مصدر
        يُحدَّث رقم الإصدار هنا.
      </p>
    </Container>
  )
}
