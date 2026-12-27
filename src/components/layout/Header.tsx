import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, MoreHorizontal, Search, X } from 'lucide-react'
import { Container } from './Container'
import { Logo } from './Logo'
import { Nav } from './Nav'
import { ThemeToggle } from './ThemeToggle'
import { TasbihCounter } from '@/components/shared/TasbihCounter'

const MORE_LINKS = [
  { to: '/favorites', label: 'المفضلة' },
  { to: '/khatma', label: 'خطة الختمة' },
  { to: '/library', label: 'المكتبة' },
  { to: '/sources', label: 'المصادر' },
  { to: '/sadaqa', label: 'صدقة على روح' },
]

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    setMobileOpen(false)
    setMoreOpen(false)
  }, [pathname])

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-4 md:h-[76px]">
        <Link to="/" className="focus-quiet flex shrink-0 items-center gap-3" aria-label="نور الهداية — الصفحة الرئيسية">
          <Logo size={34} variant="badge" />
          <span className="whitespace-nowrap font-display text-[17px] font-bold leading-none tracking-normal">نور الهداية</span>
        </Link>

        <Nav className="hidden md:flex" />
        <div className="relative hidden md:block">
          <button
            type="button"
            onClick={() => setMoreOpen((value) => !value)}
            aria-expanded={moreOpen}
            aria-controls="more-menu"
            className="focus-quiet inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-[14px] text-muted-foreground hover:text-foreground"
          >
            <MoreHorizontal className="size-4" aria-hidden />
            المزيد
          </button>
          {moreOpen ? (
            <div
              id="more-menu"
              className="absolute end-0 top-full z-50 mt-2 w-44 rounded-xl border border-border bg-card p-1.5 shadow-raised"
            >
              {MORE_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMoreOpen(false)}
                  className="focus-quiet block rounded-lg px-3 py-2 text-[13px] text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex items-center gap-0.5">
          <Link
            to="/search"
            aria-label="البحث في المصحف"
            title="البحث"
            className="focus-quiet inline-flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
          >
            <Search className="size-[18px]" aria-hidden />
          </Link>
          <TasbihCounter />
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            className="focus-quiet inline-flex size-10 items-center justify-center rounded-full text-muted-foreground md:hidden"
          >
            {mobileOpen ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </Container>

      {mobileOpen ? (
        // لوحة ثابتة بارتفاع الشاشة تحت الترويسة: لا تتأثر بطولها ولا تدفع الروابط خارج الشاشة
        <div
          id="mobile-nav"
          className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto overscroll-contain border-t border-border/70 bg-background/98 backdrop-blur-md md:hidden"
        >
          <Container className="py-2 pb-10">
            <Nav variant="stacked" onNavigate={() => setMobileOpen(false)} />
          </Container>
        </div>
      ) : null}
    </header>
  )
}
