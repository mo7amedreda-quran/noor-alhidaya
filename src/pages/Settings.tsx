import { useEffect } from 'react'
import { Moon, Sun } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import { CITIES } from '@/data/cities'
import { METHOD_LABELS, type CalcMethod } from '@/lib/prayer-times'
import { RECITERS } from '@/data/reciters'
import { useStoredValue } from '@/lib/storage'
import { toArabicDigits } from '@/lib/arabic'
import { cn } from '@/lib/utils'

const METHODS: (CalcMethod | 'auto')[] = ['auto', 'Egyptian', 'UmmAlQura', 'Dubai', 'MuslimWorldLeague']
const SCALES = [0.9, 1, 1.15, 1.3]

/** إعدادات المتصفح فقط — لا حساب ولا مزامنة؛ كل قيمة تبقى على الجهاز. */
export default function Settings() {
  const [theme, setTheme] = useStoredValue<'dark' | 'light'>('noor:theme', 'dark')
  const [scale, setScale] = useStoredValue<number>('noor:ayah-scale', 1)
  const [reciter, setReciter] = useStoredValue<string>('noor:reciter', RECITERS[0]?.id ?? '')
  const [city] = useStoredValue<string>('noor:city', CITIES[0].id)
  const [method, setMethod] = useStoredValue<string>('noor:prayer-method', 'auto')

  // الثيم يتطبّق فورًا على الصفحة
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.style.colorScheme = theme
  }, [theme])

  const cityName = CITIES.find((item) => item.id === city)?.name ?? ''
  const cityMethod = CITIES.find((item) => item.id === city)?.method ?? 'MuslimWorldLeague'

  return (
    <Container>
      <header className="enter max-w-[62ch] pt-12 sm:pt-16">
        <p className="eyebrow">الإعدادات</p>
        <h1 className="mt-4 page-title">الإعدادات</h1>
        <p className="mt-3 text-[14px] leading-8 text-muted-foreground">
          كل إعداد هنا يُحفظ في متصفحك فقط — بلا حساب وبلا مزامنة، ويمكنك تغييره في أي وقت.
        </p>
      </header>

      <div className="mt-10 flex max-w-[46rem] flex-col gap-8">
        <section aria-labelledby="s-theme">
          <h2 id="s-theme" className="eyebrow">المظهر</h2>
          <div className="mt-3 flex gap-2">
            {([['dark', 'غامق', Moon], ['light', 'فاتح', Sun]] as const).map(([value, label, Icon]) => (
              <button
                key={value}
                type="button"
                onClick={() => setTheme(value)}
                aria-pressed={theme === value}
                className={cn(
                  'focus-quiet inline-flex min-h-11 items-center gap-2 rounded-md border px-4 text-[13px]',
                  theme === value ? 'border-gold/60 bg-primary-soft text-foreground' : 'border-input text-muted-foreground',
                )}
              >
                <Icon className="size-4" aria-hidden />
                {label}
              </button>
            ))}
          </div>
        </section>

        <section aria-labelledby="s-scale">
          <h2 id="s-scale" className="eyebrow">حجم خط المصحف</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {SCALES.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setScale(value)}
                aria-pressed={Math.abs(scale - value) < 0.01}
                className={cn(
                  'focus-quiet inline-flex min-h-11 items-center rounded-md border px-4 text-[13px] tabular-nums',
                  Math.abs(scale - value) < 0.01
                    ? 'border-gold/60 bg-primary-soft text-foreground'
                    : 'border-input text-muted-foreground',
                )}
              >
                <span dir="ltr" className="inline-block">{toArabicDigits(value)}×</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-[12px] leading-6 text-muted-foreground">
            يُطبَّق على نص الآيات في صفحة السورة والمصحف.
          </p>
        </section>

        <section aria-labelledby="s-reciter">
          <h2 id="s-reciter" className="eyebrow">القارئ الافتراضي</h2>
          <label className="mt-3 flex flex-col gap-1 text-[12px] text-muted-foreground">
            القارئ
            <select
              value={reciter}
              onChange={(event) => setReciter(event.target.value)}
              className="focus-quiet min-h-11 rounded-md border border-input bg-card/40 px-3 text-[14px] text-foreground"
            >
              {RECITERS.map((item) => (
                <option key={item.id} value={item.id} className="bg-card">
                  {item.name}
                </option>
              ))}
            </select>
          </label>
        </section>

        <section aria-labelledby="s-method">
          <h2 id="s-method" className="eyebrow">طريقة حساب المواقيت</h2>
          <label className="mt-3 flex flex-col gap-1 text-[12px] text-muted-foreground">
            الطريقة
            <select
              value={method}
              onChange={(event) => setMethod(event.target.value)}
              className="focus-quiet min-h-11 rounded-md border border-input bg-card/40 px-3 text-[14px] text-foreground"
            >
              {METHODS.map((value) => (
                <option key={value} value={value} className="bg-card">
                  {value === 'auto'
                    ? `تلقائي — طريقة ${cityName} (${METHOD_LABELS[cityMethod]})`
                    : METHOD_LABELS[value]}
                </option>
              ))}
            </select>
          </label>
          <p className="mt-2 text-[12px] leading-6 text-muted-foreground">
            تغيير الطريقة يغيّر الأرقام فعليًا في بطاقة المواقيت بالصفحة الرئيسية.
          </p>
        </section>
      </div>
    </Container>
  )
}
