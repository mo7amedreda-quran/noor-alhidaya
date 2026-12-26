import { Container } from '@/components/layout/Container'
import { ATTRIBUTIONS } from '@/data/sources'

/** صفحة المصادر: كل محتوى الموقع ومنشؤه وإصداره وترخيصه — شرط للنشر الأمين. */
export default function Sources() {
  return (
    <Container>
      <header className="enter max-w-[62ch] pt-12 sm:pt-16">
        <p className="eyebrow">المصادر</p>
        <h1 className="mt-4 text-[1.9rem] sm:text-[2.4rem]">المصادر والتراخيص</h1>
        <p className="mt-3 text-[13px] leading-7 text-muted-foreground">
          كل نص ديني في الموقع من مصدر منزَّل ومُسند، بلا تعديل. هذا الجدول يوضّح المصدر والناشر والإصدار
          والترخيص لكل نوع محتوى.
        </p>
      </header>

      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[42rem] border-collapse text-start text-[13px]">
          <caption className="sr-only">جدول المصادر والتراخيص</caption>
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th scope="col" className="py-2 pe-3 text-start font-medium">المحتوى</th>
              <th scope="col" className="py-2 pe-3 text-start font-medium">الناشر</th>
              <th scope="col" className="py-2 pe-3 text-start font-medium">الإصدار</th>
              <th scope="col" className="py-2 pe-3 text-start font-medium">الترخيص</th>
            </tr>
          </thead>
          <tbody>
            {ATTRIBUTIONS.map((item) => (
              <tr key={item.name} className="border-b border-border/60 align-top">
                <td className="py-3 pe-3 text-foreground">{item.name}</td>
                <td className="py-3 pe-3 text-muted-foreground">{item.publisher}</td>
                <td className="py-3 pe-3 tabular-nums text-muted-foreground">{item.version}</td>
                <td className="py-3 pe-3 text-muted-foreground">
                  {item.license}
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="focus-quiet ms-1 text-primary underline underline-offset-4"
                  >
                    الرابط
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-8 max-w-[62ch] text-[12px] leading-6 text-muted-foreground">
        لا تُعرض إعلانات على صفحات التفسير، ولا يُعدَّل نص أي مصدر. عند صدور إصدار جديد من أي مصدر يُحدَّث
        رقم الإصدار هنا وفي موضع العرض.
      </p>
    </Container>
  )
}
