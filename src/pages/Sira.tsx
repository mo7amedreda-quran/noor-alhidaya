import { Link } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import { buildHadithTree, getHadithIndex, type HadithTreeNode } from '@/data/hadith'
import { useAsyncData } from '@/hooks/useAsyncData'
import { toArabicDigits } from '@/lib/arabic'

/** القسم الجذري في HadeethEnc الذي يحوي أبواب السيرة والتاريخ. */
const SIRA_ROOT_ID = '7'

/**
 * السيرة: صفحة مستقلة تعرض شجرة قسم «السيرة والتاريخ» من المصدر نفسه
 * (٧ جذور ← أبواب فرعية)، وكل باب يفتح أحاديثه بدرجاتها وشروحها.
 * لا نكتب نصًا من عندنا — المحتوى كله من HadeethEnc بمراجعه.
 */
export default function Sira() {
  const { data: index, error } = useAsyncData(() => getHadithIndex(), [])

  const tree = buildHadithTree(index?.categories ?? [])
  const root = tree.find((node) => node.id === SIRA_ROOT_ID) ?? null

  const Row = ({ node, depth }: { node: HadithTreeNode; depth: number }) => (
    <li className="border-b border-border/60">
      <Link
        to={`/hadith?category=${node.id}`}
        className="focus-quiet flex min-h-12 items-center justify-between gap-4 py-3 text-foreground hover:text-primary"
        style={{ paddingInlineStart: depth ? `${Math.min(depth, 3) * 14}px` : undefined }}
      >
        <span className="flex min-w-0 items-center gap-2 text-[15px]">
          {depth > 0 ? <ChevronLeft className="size-3.5 shrink-0 text-muted-foreground" aria-hidden /> : null}
          <span className="truncate">{node.title}</span>
        </span>
        <span className="shrink-0 text-[12px] tabular-nums text-muted-foreground">
          {toArabicDigits(node.count)} حديثًا
        </span>
      </Link>
      {node.children.length ? (
        <ul className="pb-1">
          {node.children.map((child) => (
            <Row key={child.id} node={child} depth={depth + 1} />
          ))}
        </ul>
      ) : null}
    </li>
  )

  return (
    <Container>
      <header className="enter max-w-[62ch] pt-12 sm:pt-16">
        <p className="eyebrow">السيرة النبوية</p>
        <h1 className="mt-4 page-title">السيرة والتاريخ</h1>
        <p className="mt-3 text-[15px] leading-8 text-muted-foreground">
          أبواب السيرة والشمائل والمغازي من موسوعة الأحاديث النبوية HadeethEnc.com — النص والدرجة
          والمرجع كما وردت في المصدر، ولا نكتب نصًا من عندنا.
        </p>
        {root ? (
          <p className="mt-2 text-[13px] text-muted-foreground">
            {toArabicDigits(root.count)} حديثًا في {toArabicDigits(root.children.length)} بابًا رئيسيًا.
          </p>
        ) : null}
      </header>

      <section className="mt-10 max-w-[62ch]" aria-labelledby="sira-chapters">
        <h2 id="sira-chapters" className="eyebrow">
          أبواب السيرة
        </h2>
        {error ? (
          <p className="mt-4 text-sm text-muted-foreground">تعذّر تحميل الأبواب. أعد تحميل الصفحة.</p>
        ) : !root ? (
          <p className="mt-4 text-sm text-muted-foreground">جارٍ التحميل…</p>
        ) : (
          <ul className="mt-4 flex flex-col">
            {root.children.length ? (
              root.children.map((child) => <Row key={child.id} node={child} depth={0} />)
            ) : (
              <Row node={root} depth={0} />
            )}
          </ul>
        )}
      </section>
    </Container>
  )
}
