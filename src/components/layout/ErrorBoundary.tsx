import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Container } from '@/components/layout/Container'
import { isChunkLoadError } from '@/lib/lazy'

interface Props {
  children: ReactNode
  /** يتغيّر مع المسار: خطأ في صفحة لا يمنع الانتقال إلى صفحة أخرى. */
  resetKey: string
}

interface State {
  error: Error | null
}

/**
 * حاجز أخطاء على مستوى الصفحة: إن انهارت صفحة، يبقى الهيدر والتذييل ويظهر
 * بدل الشاشة السوداء سبب واضح وزر «إعادة المحاولة» — ولا تُفقد حالة المستخدم
 * المحفوظة في المتصفح.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[noor] page error', error, info.componentStack)
  }

  componentDidUpdate(previous: Props) {
    if (previous.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null })
    }
  }

  private retry = () => {
    this.setState({ error: null })
  }

  private reload = () => {
    window.location.reload()
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children

    const chunk = isChunkLoadError(error)

    return (
      <Container className="py-20 sm:py-28">
        <div className="max-w-[46rem]">
          <p className="eyebrow">تعذّر العرض</p>
          <h1 className="mt-4 text-[1.7rem] sm:text-[2rem]">
            {chunk ? 'النسخة المفتوحة تغيّرت' : 'هذه الصفحة لم تُحمّل'}
          </h1>
          <p className="mt-4 text-[15px] leading-[1.9] text-muted-foreground">
            {chunk
              ? 'حُدِّث الموقع وأنت تستخدمه، فلم يجد المتصفح ملفات الصفحة القديمة. إعادة التحميل تجلب النسخة الجديدة.'
              : 'حدث خطأ غير متوقع أثناء عرض هذه الصفحة. محفوظاتك وتقدّمك محفوظة على جهازك ولم تُمس.'}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button onClick={this.reload}>
              <RotateCcw aria-hidden />
              إعادة المحاولة
            </Button>
            {chunk ? null : (
              <Button variant="outline" onClick={this.retry}>
                حاول بدون تحديث
              </Button>
            )}
            <Link
              to="/"
              className="focus-quiet text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              العودة إلى الرئيسية
            </Link>
          </div>
        </div>
      </Container>
    )
  }
}
