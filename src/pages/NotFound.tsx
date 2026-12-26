import { Link } from 'react-router-dom'
import { Container } from '@/components/layout/Container'

export default function NotFound() {
  return (
    <Container>
      <div className="max-w-[52ch] py-24">
        <span className="eyebrow">صفحة غير موجودة</span>
        <h1 className="mt-4 text-2xl font-bold sm:text-3xl">هذا المسار لا يؤدي إلى شيء</h1>
        <p className="mt-4 text-[15px] leading-8 text-muted-foreground">
          ربما تغيّر الرابط أو حُذفت الصفحة. يمكنك العودة إلى الرئيسية أو فتح المصحف.
        </p>
        <div className="mt-8 flex items-center gap-6 text-sm">
          <Link to="/" className="text-primary underline decoration-primary/25 underline-offset-4">
            الرئيسية
          </Link>
          <Link to="/quran" className="link-quiet">
            المصحف
          </Link>
        </div>
      </div>
    </Container>
  )
}
