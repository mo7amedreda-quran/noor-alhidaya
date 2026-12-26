import { Link } from 'react-router-dom'
import { ArrowLeft, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLastRead } from '@/lib/storage'

/** الفعل الرئيسي في أول شاشة: يكمل من حيث توقفت، أو يفتح أذكار الوقت. */
export function PrimaryCta() {
  const lastRead = useLastRead()
  const hour = new Date().getHours()
  const morning = hour >= 4 && hour < 15

  const target = lastRead ? `/quran/${lastRead.surah}?ayah=${lastRead.ayah}` : '/adhkar'
  const label = lastRead ? 'اقرأ من حيث توقفت' : morning ? 'أذكار الصباح' : 'أذكار المساء'

  return (
    <div className="mt-8">
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <Button asChild size="lg">
        <Link to={target}>
          {label}
          <ArrowLeft className="size-4" aria-hidden />
        </Link>
      </Button>
      <Link to="/quran" className="focus-quiet inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <BookOpen className="size-4" aria-hidden />
        فهرس المصحف
      </Link>
    </div>
    </div>
  )
}
