import { Link } from 'react-router-dom'
import { toArabicDigits } from '@/lib/arabic'
import { Container } from './Container'
import { Logo } from './Logo'
import { ALL_ROUTES } from '@/routes'
import { useStoredValue } from '@/lib/storage'

const MAIN_LINKS = ['/quran', '/tafsir', '/hadith', '/adhkar', '/radio', '/reciters', '/search', '/favorites']
const MORE_LINKS = ['/library', '/khatma', '/sadaqa']

export function Footer() {
  const year = new Date().getFullYear()
  const [sadaqa] = useStoredValue<{ name: string; relation?: string } | null>('noor:sadaqa', null)
  const byPath = (path: string) => ALL_ROUTES.find((route) => route.path === path)

  return (
    <footer className="mt-20 border-t border-border/70">
      <Container className="py-8">
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="flex items-center gap-2">
              <Logo size={24} variant="badge" />
              <span className="font-display text-sm font-bold">نور الهداية</span>
            </span>
            <nav aria-label="أقسام الموقع" className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              {[...MAIN_LINKS, ...MORE_LINKS].map((path) => (
                <Link
                  key={path}
                  to={path}
                  className="focus-quiet text-[13px] text-foreground/70 transition-colors hover:text-foreground"
                >
                  {byPath(path)?.label ?? path}
                </Link>
              ))}
            </nav>
          </div>
          {sadaqa?.name ? (
            <p className="border-s-2 border-gold/40 ps-3 text-[12.5px] leading-6 text-foreground/70">
              ما يُقرأ هنا صدقة على روح: <span className="font-bold">{sadaqa.name}</span>
              {sadaqa.relation ? ` — ${sadaqa.relation}` : ''}
            </p>
          ) : null}
        </div>
      </Container>

      <Container className="flex flex-col gap-2 border-t border-border/60 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <span>© {toArabicDigits(year)} نور الهداية</span>
        <p className="max-w-[60ch] text-[11px] leading-5 text-muted-foreground/90">
          التفسير: الميسر — مجمع الملك فهد عبر QuranEnc.com، الإصدار V1.0.1 · السعدي — QuranEnc.com · ابن كثير — مركز تفسير
          للدراسات القرآنية، رخصة CC BY 4.0 · نص المصحف — مشروع تنزيل Tanzil.net
        </p>
      </Container>
    </footer>
  )
}
