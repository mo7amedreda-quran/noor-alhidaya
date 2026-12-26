import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, Search, X } from 'lucide-react'
import { Container } from './Container'
import { Logo } from './Logo'
import { Nav } from './Nav'
import { ThemeToggle } from './ThemeToggle'
import { TasbihCounter } from '@/components/shared/TasbihCounter'

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-4 md:h-[76px]">
        <Link to="/" className="focus-quiet flex shrink-0 items-center gap-3" aria-label="نور الهداية — الصفحة الرئيسية">
          <Logo size={34} variant="badge" />
          <span className="whitespace-nowrap font-display text-[17px] font-bold leading-none tracking-normal">نور الهداية</span>
        </Link>

        <Nav className="hidden md:flex" />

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
        <div id="mobile-nav" className="border-t border-border/70 md:hidden">
          <Container className="py-2">
            <Nav variant="stacked" onNavigate={() => setMobileOpen(false)} />
          </Container>
        </div>
      ) : null}
    </header>
  )
}
