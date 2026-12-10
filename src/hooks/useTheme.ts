import { useCallback, useEffect, useRef, useState } from 'react'
import type { Theme } from '../types'

function systemTheme(): Theme {
  return typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches === false
    ? 'light'
    : 'dark'
}

/** Reads the theme the pre-paint script already set on <html>, falling back to the OS. */
function readInitialTheme(): Theme {
  const attr =
    typeof document !== 'undefined' ? document.documentElement.getAttribute('data-theme') : null
  return attr === 'light' ? 'light' : attr === 'dark' ? 'dark' : systemTheme()
}

/** Theme follows the OS by default; a manual toggle overrides and stops following. */
export function useTheme(): { theme: Theme; toggleTheme: () => void } {
  const [theme, setTheme] = useState<Theme>(readInitialTheme)
  const overridden = useRef(false)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f6f5f0' : '#171a18')
  }, [theme])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => {
      if (!overridden.current) setTheme(mq.matches ? 'dark' : 'light')
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const toggleTheme = useCallback(() => {
    overridden.current = true
    setTheme((t) => (t === 'light' ? 'dark' : 'light'))
  }, [])

  return { theme, toggleTheme }
}
