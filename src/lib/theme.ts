import { useCallback, useEffect, useState } from 'react'
import { readVersioned, STORAGE_KEYS, writeVersioned } from './storage'

export type Theme = 'dark' | 'light'

function initialTheme(): Theme {
  const saved = readVersioned<Theme | null>(STORAGE_KEYS.theme, null).data
  if (saved === 'dark' || saved === 'light') return saved
  return 'dark'
}

function apply(theme: Theme) {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.style.colorScheme = theme
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#07130F' : '#FBF8F2')
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(initialTheme)

  useEffect(() => {
    apply(theme)
  }, [theme])

  const toggle = useCallback(() => {
    setTheme((current) => {
      const next: Theme = current === 'dark' ? 'light' : 'dark'
      writeVersioned(STORAGE_KEYS.theme, next)
      return next
    })
  }, [])

  return { theme, toggle }
}
