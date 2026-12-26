import { useEffect, useState } from 'react'

export interface AsyncState<T> {
  data: T | null
  error: string | null
  loading: boolean
}

/** حالة تحميل بسيطة لبيانات محلية — تتجاهل النتيجة إن أُلغيت الصفحة. */
export function useAsyncData<T>(loader: () => Promise<T>, deps: unknown[] = []): AsyncState<T> {
  const [state, setState] = useState<AsyncState<T>>({ data: null, error: null, loading: true })

  useEffect(() => {
    let alive = true
    setState((current) => ({ ...current, loading: true, error: null }))
    loader()
      .then((data) => {
        if (alive) setState({ data, error: null, loading: false })
      })
      .catch((error: unknown) => {
        if (alive) {
          const message = error instanceof Error ? error.message : String(error)
          setState({ data: null, error: message, loading: false })
        }
      })
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return state
}
