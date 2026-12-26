import { NavLink } from 'react-router-dom'

/** تسميات مختصرة للشاشات المتوسطة (٧٦٨–١٠٢٣) عشان الشريط ما يتكسرش */
const SHORT_LABELS: Record<string, string> = {
  '/sadaqa': 'صدقة',
  '/hadith': 'أحاديث',
}
import { cn } from '@/lib/utils'
import { NAV_ROUTES } from '@/routes'

const EXTRA_ROUTES = [
  { path: '/library', label: 'المكتبة' },
  { path: '/sources', label: 'المصادر' },
]

interface NavProps {
  className?: string
  onNavigate?: () => void
  variant?: 'bar' | 'stacked'
}

export function Nav({ className, onNavigate, variant = 'bar' }: NavProps) {
  return (
    <nav aria-label="أقسام الموقع" className={cn(variant === 'bar' ? 'flex-nowrap items-center gap-5 xl:gap-7' : 'flex-col', className)}>
      {(variant === 'stacked' ? [...NAV_ROUTES, ...EXTRA_ROUTES] : NAV_ROUTES).map((route) => (
        <NavLink
          key={route.path}
          to={route.path}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'focus-quiet relative whitespace-nowrap text-[15px] transition-colors after:absolute after:-bottom-1.5 after:start-0 after:h-px after:w-0 after:bg-gold/60 after:transition-[width] after:duration-200 hover:after:w-full',
              variant === 'stacked' && 'block border-b border-border/60 py-3',
              isActive
                ? 'text-foreground after:w-full'
                : 'text-muted-foreground hover:text-foreground',
            )
          }
        >
          {SHORT_LABELS[route.path] ? (
            <>
              <span className="lg:hidden">{SHORT_LABELS[route.path]}</span>
              <span className="hidden lg:inline">{route.label}</span>
            </>
          ) : (
            route.label
          )}
        </NavLink>
      ))}
    </nav>
  )
}
