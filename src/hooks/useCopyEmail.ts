import { useCallback, useEffect, useRef, useState } from 'react'

function fallbackCopy(text: string): void {
  const ta = document.createElement('textarea')
  ta.value = text
  ta.style.position = 'fixed'
  ta.style.opacity = '0'
  document.body.appendChild(ta)
  ta.focus()
  ta.select()
  try {
    document.execCommand('copy')
  } catch {
    /* clipboard unavailable — user can copy manually */
  }
  document.body.removeChild(ta)
}

/** Writes text to the clipboard with an execCommand fallback. */
export function copyText(text: string): void {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).catch(() => fallbackCopy(text))
  } else {
    fallbackCopy(text)
  }
}

/** Copy-to-clipboard for the contact section, with a transient "// copied" flash. */
export function useCopyEmail(email: string): { message: string; copy: () => void } {
  const [message, setMessage] = useState('')
  const timer = useRef<number | null>(null)

  const copy = useCallback(() => {
    copyText(email)
    setMessage(`// copied — ${email}`)
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMessage(''), 2400)
  }, [email])

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current)
    },
    [],
  )

  return { message, copy }
}
