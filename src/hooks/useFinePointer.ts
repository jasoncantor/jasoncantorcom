import { useEffect, useState } from 'react'

const FINE = '(pointer: fine)'
const WIDE = '(min-width: 768px)'

function computeFine(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia(FINE).matches && window.matchMedia(WIDE).matches
}

/**
 * Live (pointer: fine) AND (min-width: 768px) gate, shared by both windows so they compute
 * the drag/resize eligibility identically. Two MQLs created once; listeners cleaned up
 * (StrictMode-safe). When false, drag/resize are fully gated off (no scroll hijack on touch).
 */
export function useFinePointer(): boolean {
  const [isFinePointer, setIsFinePointer] = useState(computeFine)

  useEffect(() => {
    const fine = window.matchMedia(FINE)
    const wide = window.matchMedia(WIDE)
    const onChange = () => setIsFinePointer(fine.matches && wide.matches)
    fine.addEventListener('change', onChange)
    wide.addEventListener('change', onChange)
    return () => {
      fine.removeEventListener('change', onChange)
      wide.removeEventListener('change', onChange)
    }
  }, [])

  return isFinePointer
}
