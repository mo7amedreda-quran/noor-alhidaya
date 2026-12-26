import { useState } from 'react'
import { Container } from '@/components/layout/Container'
import { Button } from '@/components/ui/button'
import { useStoredValue } from '@/lib/storage'

interface SadaqaState {
  name: string
  relation?: string
}

export default function Sadaqa() {
  const [saved, setSaved] = useStoredValue<SadaqaState | null>('noor:sadaqa', null)
  const [name, setName] = useState(saved?.name ?? '')
  const [relation, setRelation] = useState(saved?.relation ?? '')

  return (
    <Container>
      <header className="enter max-w-[62ch] pt-12 sm:pt-16">
        <p className="eyebrow">صدقة على روح</p>
        <h1 className="mt-4 text-[1.9rem] sm:text-[2.4rem]">صدقة جارية على روح عزيز</h1>
      </header>

      {saved?.name ? (
        <div className="mt-8 max-w-[52ch] rounded-xl bg-card/70 p-5">
          <p className="text-sm text-foreground/85">
            الموقع الآن صدقة على روح: <span className="font-bold">{saved.name}</span>
            {saved.relation ? ` — ${saved.relation}` : ''}
          </p>
          <div className="mt-4 flex flex-wrap gap-4 text-xs">
            <button
              type="button"
              onClick={() => {
                setSaved(null)
                setName('')
                setRelation('')
              }}
              className="focus-quiet text-muted-foreground hover:text-destructive"
            >
              إزالة الاسم
            </button>
            <span className="text-muted-foreground">يظهر في التذييل وفي أعلى الصفحة الرئيسية.</span>
          </div>
        </div>
      ) : null}

      <p id="sadaqa-help" className="mt-6 max-w-[46rem] text-[13px] leading-6 text-muted-foreground">
        بعد الحفظ يظهر الاسم في تذييل الصفحات وفي أعلى الرئيسية، فكل من يقرأ هنا يدعو له. الاسم بيتحفظ على جهازك بس، ومش بيتبعت لأي مكان.
      </p>

      <form
        className="mt-4 flex max-w-[36rem] flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          if (!name.trim()) return
          setSaved({ name: name.trim(), relation: relation.trim() || undefined })
        }}
      >
        <div>
          <label htmlFor="sadaqa-name" className="eyebrow">
            الاسم <span className="text-gold">(إلزامي)</span>
          </label>
          <input
            id="sadaqa-name"
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              event.target.setCustomValidity('')
            }}
            onInvalid={(event) => {
              const input = event.target as HTMLInputElement
              input.setCustomValidity(input.value.trim() ? 'الاسم فيه حروف غير مسموحة' : 'اكتب الاسم الأول')
            }}
            required
            aria-required="true"
            aria-describedby="sadaqa-help"
            placeholder="اكتب الاسم كما تحب أن يُذكر"
            className="focus-quiet mt-2 w-full rounded-lg border border-input bg-card/40 px-4 py-2.5 text-[15px]"
          />
        </div>
        <div>
          <label htmlFor="sadaqa-relation" className="eyebrow">
            صلة القرابة (اختياري)
          </label>
          <input
            id="sadaqa-relation"
            value={relation}
            onChange={(event) => setRelation(event.target.value)}
            aria-describedby="sadaqa-help"
            placeholder="مثال: أبي، أمي، جدي"
            className="focus-quiet mt-2 w-full rounded-lg border border-input bg-card/40 px-4 py-2.5 text-[15px]"
          />
        </div>
        <Button type="submit" className="w-fit">
          احفظ الاسم
        </Button>
      </form>
    </Container>
  )
}
