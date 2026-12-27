import { Link } from 'react-router-dom'
import { toArabicDigits } from '@/lib/arabic'
import { Container } from './Container'
import { Logo } from './Logo'
import { ALL_ROUTES } from '@/routes'
import { useStoredValue } from '@/lib/storage'

const MAIN_LINKS = ['/quran', '/tafsir', '/hadith', '/adhkar', '/radio', '/reciters', '/search', '/favorites']
const MORE_LINKS = ['/library', '/sources', '/khatma', '/sadaqa']

export function Footer() {
  const year = new Date().getFullYear()
  const [sadaqa] = useStoredValue<{ name: string; relation?: string } | null>('noor:sadaqa', null)
  const byPath = (path: string) => ALL_ROUTES.find((route) => route.path === path)

  return (
    <footer className="mt-20 border-t border-border/70">
      <Container className="grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex flex-col gap-3">
          <span className="flex items-center gap-2.5">
            <Logo size={28} variant="badge" />
            <span className="font-display text-base font-bold">نور الهداية</span>
          </span>
          {sadaqa?.name ? (
            <p className="mt-2 border-s-2 border-gold/40 ps-3 text-[13px] leading-6 text-foreground/80">
              ما يُقرأ هنا صدقة على روح: <span className="font-bold">{sadaqa.name}</span>
              {sadaqa.relation ? ` — ${sadaqa.relation}` : ''}
            </p>
          ) : null}
        </div>

        <nav aria-label="الأقسام" className="flex flex-col gap-2.5">
          <span className="eyebrow">الأقسام</span>
          {MAIN_LINKS.map((path) => (
            <Link key={path} to={path} className="focus-quiet w-fit text-[15px] text-foreground/75 transition-colors hover:text-foreground">
              {byPath(path)?.label ?? path}
            </Link>
          ))}
        </nav>

        <nav aria-label="المزيد" className="flex flex-col gap-2.5">
          <span className="eyebrow">المزيد</span>
          {MORE_LINKS.map((path) => (
            <Link key={path} to={path} className="focus-quiet w-fit text-[15px] text-foreground/75 transition-colors hover:text-foreground">
              {byPath(path)?.label ?? path}
            </Link>
          ))}
        </nav>
      </Container>

      <Container className="flex flex-col gap-2 border-t border-border/60 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <span>© {toArabicDigits(year)} نور الهداية</span>
      </Container>
    </footer>
  )
}
