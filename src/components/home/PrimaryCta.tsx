import { Link } from 'react-router-dom'
import { ArrowLeft, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLastRead } from '@/lib/storage'

/** الفعل الرئيسي في أول شاشة: يكمل من حيث توقفت، أو يفتح أذكار الوقت. */
export function PrimaryCta() {
  const lastRead = useLastRead()
  const hour = new Date().getHours()
  const morning = hour >= 4 && hour < 15

  // الفعل الأقوى في الصفحة يبدأ القراءة دائمًا — الأذكار رابط ثانوي
  const target = lastRead ? `/quran/${lastRead.surah}?ayah=${lastRead.ayah}` : '/quran/1'
  const label = lastRead ? 'اقرأ من حيث توقفت' : 'ابدأ من الفاتحة'
  const adhkar = morning ? 'أذكار الصباح' : 'أذكار المساء'

  return (
    <div className="he-primary-cta mt-8">
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <Button asChild size="lg">
        <Link to={target}>
          {label}
          <ArrowLeft className="size-4" aria-hidden />
        </Link>
      </Button>
      <Link to="/quran" className="focus-quiet inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <BookOpen className="size-4" aria-hidden />
        فهرس المصحف
      </Link>
      <Link to="/adhkar" className="focus-quiet inline-flex min-h-11 items-center text-sm text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground">
        {adhkar}
      </Link>
    </div>
    </div>
  )
}
