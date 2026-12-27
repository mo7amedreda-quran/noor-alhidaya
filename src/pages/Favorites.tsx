import { Link } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import { localizeDigits } from '@/lib/arabic'
import { itemsLabel } from '@/lib/plural'
import { stripStandaloneMarks } from '@/lib/quran-text'
import { getFavorites, STORAGE_EVENT, useFavorites } from '@/lib/storage'

export default function Favorites() {
  const favorites = useFavorites()

  const remove = (type: string, id: string) => {
    const next = getFavorites().filter((item) => !(item.type === type && item.id === id))
    try {
      localStorage.setItem('noor:favorites', JSON.stringify(next))
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new CustomEvent(STORAGE_EVENT, { detail: { key: 'noor:favorites' } }))
  }

  return (
    <Container>
      <header className="enter max-w-[62ch] pt-12 sm:pt-16">
        <p className="eyebrow">ما حفظته</p>
        <h1 className="mt-4 page-title">المفضلة</h1>
        <p className="mt-3 text-[13px] text-muted-foreground">{itemsLabel(favorites.length)}</p>
      </header>

      {favorites.length === 0 ? (
        <div className="mt-10 max-w-[52ch]">
          <p className="text-sm leading-8 text-muted-foreground">
            لا شيء محفوظ بعد. اضغط أيقونة الحفظ عند أي آية أو ذكر أو حديث ليظهر هنا.
          </p>
          <Link
            to="/quran"
            className="focus-quiet mt-4 inline-flex min-h-11 items-center rounded-lg border border-border px-4 text-sm text-primary hover:border-gold/50"
          >
            افتح المصحف
          </Link>
        </div>
      ) : (
        <ul className="mt-8 flex flex-col">
          {favorites.map((item) => (
            <li key={`${item.type}-${item.id}`} className="border-b border-border/60 py-6">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  {item.text ? (
                    <p className={item.type === 'ayah' ? 'ayah-text-sm text-foreground' : 'text-[16px] leading-8 text-foreground'}>
                      {item.type === 'ayah' ? stripStandaloneMarks(item.text ?? '') : localizeDigits(item.text ?? '')}
                    </p>
                  ) : null}
                  {item.reference ? (
                    <p className="mt-2 text-[13px] text-muted-foreground">{localizeDigits(item.reference)}</p>
                  ) : null}
                  {item.type === 'ayah' && item.surah ? (
                    <Link
                      to={`/quran/${item.surah}?ayah=${item.ayah}`}
                      className="focus-quiet mt-2 inline-block text-xs text-primary underline decoration-primary/25 underline-offset-4"
                    >
                      افتح في المصحف
                    </Link>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('إزالة هذا العنصر من المفضلة؟')) remove(item.type, item.id)
                  }}
                  aria-label="إزالة من المفضلة"
                  className="focus-quiet inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Container>
  )
}
