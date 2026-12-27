import { Suspense, useEffect, type ReactNode } from 'react'
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { ScrollToTop } from '@/components/layout/ScrollToTop'
import { ErrorBoundary } from '@/components/layout/ErrorBoundary'
import { MiniPlayer } from '@/components/player/MiniPlayer'
import { usePlayer } from '@/lib/player'
import { lazyWithRetry } from '@/lib/lazy'
import { ALL_ROUTES } from '@/routes'
import { useAdhkarReminders } from '@/lib/reminders'
import { applyPageMeta } from '@/lib/meta'
import Surah from '@/pages/Surah'
import NotFound from '@/pages/NotFound'
const Mushaf = lazyWithRetry(() => import('@/pages/Mushaf'))
const Tafsir = lazyWithRetry(() => import('@/pages/Tafsir'))

/** حاجز أخطاء لكل صفحة: يُصفَّر عند تغيير المسار فلا يبقى الخطأ عالقًا. */
function PageBoundary({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  return <ErrorBoundary resetKey={pathname}>{children}</ErrorBoundary>
}

function PageMeta() {
  const { pathname } = useLocation()
  useEffect(() => {
    applyPageMeta(pathname)
  }, [pathname])
  return null
}

/** مساحة سفلية بمقدار المشغّل الصغير حتى ما يغطّيش آخر المحتوى. */
function PlayerSpace() {
  const player = usePlayer()
  return player.track ? <div aria-hidden className="h-[4.5rem]" /> : null
}

export default function App() {
  useAdhkarReminders()

  const focusMain = () => {
    const main = document.getElementById('main')
    main?.focus()
  }

  return (
    <HashRouter>
      <ScrollToTop />
      <PageMeta />
      {/* زر لا رابط: href="#main" يتصادم مع راوتر الهاش ويفتح صفحة غير موجودة */}
      <button
        type="button"
        onClick={focusMain}
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-card focus:px-4 focus:py-2 focus:text-sm focus:shadow-raised"
      >
        تخطَّ إلى المحتوى
      </button>

      <div className="flex min-h-dvh flex-col">
        <Header />
        <main id="main" tabIndex={-1} lang="ar" dir="rtl" className="flex-1 outline-none">
          <PageBoundary>
          <Suspense
            fallback={
              <div
                role="status"
                aria-live="polite"
                className="mx-auto min-h-[70vh] max-w-[1160px] px-5 py-24 text-sm text-muted-foreground sm:px-8 lg:px-10"
              >
                جارٍ التحميل…
              </div>
            }
          >
          <Routes>
            {ALL_ROUTES.map((route) => (
              <Route key={route.path} path={route.path} element={route.element} />
            ))}
            {/* مسارات فرعية تستخدم نفس الصفحة؛ الصفحة تقرأ المعرّف من useParams */}
            <Route path="/quran/:surah" element={<Surah />} />
            <Route path="/mushaf" element={<Mushaf />} />
            <Route path="/mushaf/:page" element={<Mushaf />} />
            <Route path="/tafsir/:surah" element={<Tafsir />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
          </PageBoundary>
        </main>
        <Footer />
        <PlayerSpace />
        <MiniPlayer />
      </div>
    </HashRouter>
  )
}
