import { useState } from 'react'
import { Minus, Check } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { KHATMA_UNITS, unitTotal, useKhatma, type KhatmaUnit } from '@/lib/khatma'
import { fromArabicDigits, toArabicDigits } from '@/lib/arabic'
import { formatGregorian } from '@/lib/date'

export default function Khatma() {
  const { plan, start, addToday, undo, reset, addedToday, remainingUnits, remainingDays, progress, finishDate } =
    useKhatma()
  const [unit, setUnit] = useState<KhatmaUnit>('juz')
  const [perDay, setPerDay] = useState(1)
  const [perDayError, setPerDayError] = useState<string | null>(null)
  const unitLabel = KHATMA_UNITS.find((item) => item.id === unit)?.label ?? ''
  const [confirmReset, setConfirmReset] = useState(false)
  const [note, setNote] = useState<string | null>(null)

  return (
    <Container>
      <header className="enter max-w-[62ch] pt-12 sm:pt-16">
        <p className="eyebrow">خطة الختمة</p>
        <h1 className="mt-4 page-title">خطة الختمة</h1>
      </header>

      {!plan ? (
        <form
          className="mt-8 flex max-w-[34rem] flex-col gap-5"
          onSubmit={(event) => {
            event.preventDefault()
            start(unit, perDay)
          }}
        >
          <div>
            <label htmlFor="unit" className="eyebrow">
              الوحدة
            </label>
            <select
              id="unit"
              value={unit}
              onChange={(event) => {
                const next = event.target.value as KhatmaUnit
                setUnit(next)
                // تبديل الوحدة لا يترك رقمًا أكبر من سقفها
                setPerDay((current) => Math.min(current, unitTotal(next)))
                setPerDayError(null)
              }}
              className="focus-quiet mt-2 w-full rounded-lg border border-input bg-card/40 px-3 py-2.5 text-sm"
            >
              {KHATMA_UNITS.map((item) => (
                <option key={item.id} value={item.id} className="bg-card">
                  {item.label} ({toArabicDigits(item.total)})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="perDay" className="eyebrow">
              المقدار اليومي
            </label>
            <input
              id="perDay"
              type="text"
              inputMode="numeric"
              pattern="[٠-٩0-9]*"
              value={toArabicDigits(perDay)}
              onChange={(event) => {
                const digits = fromArabicDigits(event.target.value).replace(/[^0-9]/g, '')
                const parsed = Number(digits)
                // رقم صحيح فقط داخل حدود الوحدة؛ غير ذلك يبقى الحقل كما هو ونوضّح السبب
                if (!Number.isFinite(parsed) || digits === '') {
                  setPerDayError('اكتب عددًا صحيحًا.')
                  return
                }
                const rounded = Math.floor(parsed)
                if (rounded < 1 || rounded > unitTotal(unit)) {
                  setPerDayError(`المقدار من ١ إلى ${toArabicDigits(unitTotal(unit))} ${unitLabel}.`)
                  return
                }
                setPerDayError(null)
                setPerDay(rounded)
              }}
              aria-describedby="khatma-help khatma-preview"
              className="focus-quiet mt-2 w-full rounded-lg border border-input bg-card/40 px-3 py-2.5 text-sm tabular-nums"
            />
            <p id="khatma-help" className="mt-2 text-[11px] text-muted-foreground">
              من ١ إلى {toArabicDigits(unitTotal(unit))} {KHATMA_UNITS.find((item) => item.id === unit)?.label} في اليوم.
            </p>
          </div>
          {perDayError ? (
            <p role="alert" className="text-[13px] text-destructive">{perDayError}</p>
          ) : null}
          <p id="khatma-preview" role="status" aria-live="polite" className="text-[13px] text-foreground/85">
            {(() => {
              const per = Math.max(1, Math.floor(perDay) || 1)
              const days = Math.ceil(unitTotal(unit) / per)
              // آخر يوم = البداية + (عدد الأيام − ١): ٣٠ يومًا تبدأ اليوم تنتهي في اليوم الـ٣٠
              const finish = new Date()
              finish.setDate(finish.getDate() + Math.max(0, days - 1))
              return `بمعدل ${toArabicDigits(per)} ${KHATMA_UNITS.find((item) => item.id === unit)?.label} يوميًا تختم في ${toArabicDigits(days)} يومًا — ${formatGregorian(finish)}.`
            })()}
          </p>
          <p className="text-[13px] leading-6 text-muted-foreground">
            اختر وحدة التقدّم (جزء أو صفحة أو آية أو سورة) والمقدار اليومي، ثم اضغط «أضفت ورد اليوم» كل يوم
            لتتابع تقدّمك. الخطوة تُضاف مرة واحدة في اليوم، وزر «تراجع» يخصم آخر إضافة.
          </p>
          <Button type="submit" className="w-fit">
            ابدأ الخطة
          </Button>
        </form>
      ) : (
        <div className="mt-8 max-w-[42rem]">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <p className="text-sm text-foreground/85">
              {toArabicDigits(plan.perDay)}{' '}
              {KHATMA_UNITS.find((item) => item.id === plan.unit)?.label} يوميًا
            </p>
            <p className="text-xs text-muted-foreground">
              {toArabicDigits(plan.done)} من {toArabicDigits(unitTotal(plan.unit))}
            </p>
          </div>
          <Progress value={progress} label="تقدّم الختمة" className="mt-3" />
          <p className="mt-4 text-[15px] text-foreground/85">
            باقي {toArabicDigits(remainingUnits)}{' '}
            {KHATMA_UNITS.find((item) => item.id === plan.unit)?.label} —{' '}
            {remainingDays > 0 ? `${toArabicDigits(remainingDays)} يومًا` : 'ختمت، تقبّل الله'}
            {finishDate && remainingDays > 0 ? (
              <span className="text-muted-foreground"> · متوقّع {formatGregorian(finishDate)}</span>
            ) : null}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button
              onClick={() => {
                const added = addToday(plan.perDay)
                setNote(added ? null : 'ورد اليوم مُضاف بالفعل — تُضاف خطوة واحدة كل يوم.')
              }}
              disabled={addedToday}
              aria-describedby="khatma-daily-note"
            >
              {addedToday ? <Check aria-hidden /> : null}
              {addedToday ? 'أُضيف ورد اليوم' : 'أضفت ورد اليوم'}
            </Button>
            <Button variant="secondary" onClick={undo} disabled={plan.done <= 0} aria-label="تراجع عن آخر إضافة">
              <Minus aria-hidden />
              تراجع
            </Button>
            {confirmReset ? (
              <span className="flex flex-wrap items-center gap-2 rounded-lg border border-destructive/40 px-3 py-2 text-xs">
                <span className="text-foreground">إعادة الضبط تمحو تقدّمك كله. متأكد؟</span>
                <button
                  type="button"
                  onClick={() => {
                    // تأكيد فقط لو فيه تقدّم فعلي؛ خطة جديدة تُلغى بلا سؤال
                    if (!plan || plan.done === 0 || window.confirm('إلغاء خطة الختمة كلها؟ لا يمكن التراجع.')) reset()
                    setConfirmReset(false)
                    setNote(null)
                  }}
                  className="focus-quiet rounded-md bg-destructive px-2.5 py-1 text-destructive-foreground"
                >
                  نعم، أعد الضبط
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="focus-quiet rounded-md border border-border px-2.5 py-1 text-muted-foreground hover:text-foreground"
                >
                  إلغاء
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="focus-quiet text-xs text-muted-foreground hover:text-destructive"
              >
                إعادة ضبط الخطة
              </button>
            )}
          </div>
          <p id="khatma-daily-note" className="mt-3 text-[11px] text-muted-foreground" aria-live="polite">
            {note ?? 'أضف مرة واحدة في اليوم. زر «تراجع» يخصم آخر إضافة من تقدّمك.'}
          </p>
        </div>
      )}
    </Container>
  )
}
