import { useMemo } from 'react'

/** Detects macOS to pick the right ⌘K vs Ctrl K label. */
export function usePlatform(): { isMac: boolean; cmdkLabel: '⌘K' | 'Ctrl K' } {
  return useMemo(() => {
    const isMac =
      typeof navigator !== 'undefined' &&
      (/Mac|iPhone|iPad|iPod/.test(navigator.platform) || /Mac/.test(navigator.userAgent))
    return { isMac, cmdkLabel: isMac ? '⌘K' : 'Ctrl K' }
  }, [])
}
