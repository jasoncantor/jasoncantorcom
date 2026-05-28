import { useCallback, useEffect, useRef, useState } from 'react'

/** Finite window state for the hero console. Only ONE non-open state at a time. */
export type ConsoleState = 'open' | 'min' | 'closed'

/**
 * Names the focusable controls so focus can be returned to the one that triggered a
 * change. `r`/`y`/`g` are the traffic-light dots (rendered while open/min); `reopen`
 * is the closed-strip button (rendered only while closed) — closing moves focus there
 * since the red dot is hidden, and reopening returns focus to the red dot.
 */
type DotKey = 'r' | 'y' | 'g' | 'reopen'
type DotRefs = Record<DotKey, React.RefObject<HTMLButtonElement | null>>

export interface WindowControls {
  windowState: ConsoleState
  isZoomed: boolean
  close: () => void
  minimize: () => void
  zoom: () => void
  /** One-step-back restore from minimized OR closed (not zoom — Escape handles zoom first). */
  restore: () => void
  /** Explicit reopen from the slim closed strip. */
  reopen: () => void
  consoleRef: React.RefObject<HTMLDivElement | null>
  ghostRef: React.RefObject<HTMLDivElement | null>
  barRef: React.RefObject<HTMLDivElement | null>
  dotRefs: DotRefs
}

// Motion durations as named constants (mirrors the CSS spring vocabulary).
const ZOOM_MS = 300

/**
 * Optional hooks-into points for a layered sub-hook (e.g. useFloatingWindow). The single
 * load-bearing coupling: `onBeforeStateChange` fires synchronously as the FIRST statement
 * of every non-open transition (close / minimize / zoom — including the FLIP measure in
 * enterZoom) so a drag transform / resize size can be cleared BEFORE any getBoundingClientRect.
 */
export interface WindowControlsOptions {
  onBeforeStateChange?: () => void
}

/**
 * Honest little window manager for the hero console.
 *
 * `windowState` is a 3-state FSM; `isZoomed` is an orthogonal boolean that only
 * layers on top of `open`. All listeners / rAF / focus-return handles live in refs
 * and are cleaned up, so this is StrictMode-safe. `reducedMotion` is taken live as an
 * argument: the FLIP measurement is skipped entirely when it is true (no forced reflow),
 * and the value is re-read at transition time so toggling mid-state snaps the next move.
 */
export function useWindowControls(
  reducedMotion: boolean,
  opts?: WindowControlsOptions,
): WindowControls {
  const [windowState, setWindowState] = useState<ConsoleState>('open')
  const [isZoomed, setIsZoomed] = useState(false)

  // Read the callback live via a ref so the transition closures stay stable.
  const beforeChangeRef = useRef<(() => void) | undefined>(undefined)
  beforeChangeRef.current = opts?.onBeforeStateChange

  const consoleRef = useRef<HTMLDivElement | null>(null)
  const ghostRef = useRef<HTMLDivElement | null>(null)
  const barRef = useRef<HTMLDivElement | null>(null)
  const dotRefs: DotRefs = {
    r: useRef<HTMLButtonElement | null>(null),
    y: useRef<HTMLButtonElement | null>(null),
    g: useRef<HTMLButtonElement | null>(null),
    reopen: useRef<HTMLButtonElement | null>(null),
  }

  // Refs-as-source-of-truth for the single document keydown listener.
  const stateRef = useRef<ConsoleState>(windowState)
  stateRef.current = windowState
  const zoomedRef = useRef(isZoomed)
  zoomedRef.current = isZoomed
  const reducedRef = useRef(reducedMotion)
  reducedRef.current = reducedMotion

  // Animation / scroll-lock bookkeeping, all ref-stored for clean teardown.
  const rafRef = useRef<number | null>(null)
  const focusRafRef = useRef<number | null>(null)
  const scrollLockedRef = useRef(false)

  const cancelRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  /** Move focus to a dot on the next frame so it never falls through to <body>. */
  const focusDot = useCallback((key: DotKey) => {
    if (focusRafRef.current !== null) cancelAnimationFrame(focusRafRef.current)
    focusRafRef.current = requestAnimationFrame(() => {
      focusRafRef.current = null
      dotRefs[key].current?.focus()
    })
    // dotRefs is a stable ref container; intentionally not a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ——— scroll lock (only used while zoomed) ———
  const lockScroll = useCallback(() => {
    if (scrollLockedRef.current) return
    const doc = document.documentElement
    const gutter = window.innerWidth - doc.clientWidth
    doc.style.overflow = 'hidden'
    if (gutter > 0) doc.style.paddingRight = `${gutter}px`
    scrollLockedRef.current = true
  }, [])

  const releaseScroll = useCallback(() => {
    if (!scrollLockedRef.current) return
    const doc = document.documentElement
    doc.style.overflow = ''
    doc.style.paddingRight = ''
    scrollLockedRef.current = false
  }, [])

  // ——— FLIP teardown: clear the inline transform/fixed positioning + ghost ———
  const clearFlip = useCallback(() => {
    cancelRaf()
    const el = consoleRef.current
    if (el) {
      el.style.transform = ''
      el.style.transformOrigin = ''
      el.style.transition = ''
    }
    const ghost = ghostRef.current
    if (ghost) ghost.style.height = ''
  }, [cancelRaf])

  /**
   * Promote the SAME .console element to a centered fixed overlay using FLIP.
   * Reduced-motion: skip the measure-invert-play reflow and let CSS place it
   * (only the single height read for the in-flow ghost spacer remains).
   */
  const enterZoom = useCallback(() => {
    // Clear any drag transform / resize size BEFORE the resting rect is measured, so the
    // FLIP captures the true home slot and re-centers to translate(-50%,-50%) exactly.
    beforeChangeRef.current?.()
    const el = consoleRef.current
    // One passive read to size the spacer that holds the in-flow slot (prevents reflow jump).
    const restingHeight = el ? el.getBoundingClientRect().height : 0
    const ghost = ghostRef.current
    if (ghost && restingHeight) ghost.style.height = `${restingHeight}px`
    lockScroll()
    if (!el || reducedRef.current) return

    const first = el.getBoundingClientRect()
    // `.is-zoomed` is applied by render; measure the resting rect now, then on the
    // next frame the element is already fixed/centered — invert + play to identity.
    cancelRaf()
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null
      const last = el.getBoundingClientRect()
      const dx = first.left - last.left
      const dy = first.top - last.top
      const sx = last.width ? first.width / last.width : 1
      const sy = last.height ? first.height / last.height : 1
      el.style.transformOrigin = 'top left'
      el.style.transition = 'none'
      el.style.transform = `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`
      // force the inverted frame to commit, then play to identity
      void el.offsetWidth
      el.style.transition = `transform ${ZOOM_MS}ms var(--spring)`
      el.style.transform = ''
    })
  }, [lockScroll, cancelRaf])

  /** Reverse the FLIP back to the resting slot (ghost still holds the layout). */
  const exitZoom = useCallback(() => {
    const el = consoleRef.current
    const ghost = ghostRef.current
    if (!el || !ghost || reducedRef.current) {
      clearFlip()
      releaseScroll()
      return
    }
    const last = el.getBoundingClientRect()
    const target = ghost.getBoundingClientRect()
    const dx = target.left - last.left
    const dy = target.top - last.top
    const sx = last.width ? target.width / last.width : 1
    const sy = last.height ? target.height / last.height : 1
    cancelRaf()
    el.style.transformOrigin = 'top left'
    el.style.transition = `transform ${ZOOM_MS}ms var(--spring)`
    el.style.transform = `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`
    const onEnd = () => {
      el.removeEventListener('transitionend', onEnd)
      clearFlip()
      releaseScroll()
    }
    el.addEventListener('transitionend', onEnd)
  }, [clearFlip, releaseScroll, cancelRaf])

  // ——— transitions ———
  const close = useCallback(() => {
    beforeChangeRef.current?.()
    if (zoomedRef.current) {
      setIsZoomed(false)
      exitZoom()
    }
    setWindowState('closed')
    // The red dot is hidden while closed — move focus to the closed-strip reopen button.
    focusDot('reopen')
  }, [exitZoom, focusDot])

  const reopen = useCallback(() => {
    setWindowState('open')
    focusDot('r')
  }, [focusDot])

  const minimize = useCallback(() => {
    beforeChangeRef.current?.()
    if (zoomedRef.current) {
      setIsZoomed(false)
      exitZoom()
    }
    setWindowState('min')
    focusDot('y')
  }, [exitZoom, focusDot])

  /** Restore from minimized or closed (the inverse the body region owns). */
  const restore = useCallback(() => {
    const prev = stateRef.current
    if (prev === 'open') return
    setWindowState('open')
    focusDot(prev === 'closed' ? 'r' : 'y')
  }, [focusDot])

  const zoom = useCallback(() => {
    if (stateRef.current === 'closed') return // no-op while closed
    beforeChangeRef.current?.()
    if (zoomedRef.current) {
      // toggle off
      setIsZoomed(false)
      exitZoom()
      focusDot('g')
      return
    }
    // never zoom an empty shell: auto-restore a minimized body first, then
    // defer the FLIP measure one frame so we never capture the collapsed rect.
    if (stateRef.current === 'min') {
      setWindowState('open')
      setIsZoomed(true)
      cancelRaf()
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null
        enterZoom()
      })
    } else {
      setIsZoomed(true)
      enterZoom()
    }
    focusDot('g')
  }, [enterZoom, exitZoom, focusDot, cancelRaf])

  // ——— single document keydown listener (Escape = one step back) ———
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      // Let the command palette keep priority over Escape.
      const paletteOpen = document.getElementById('paletteOverlay') !== null
      if (paletteOpen) return

      // Scope: act only when zoomed (modal) OR when focus lives inside the hero region.
      const inHero =
        consoleRef.current?.contains(document.activeElement) ||
        document.getElementById('hero')?.contains(document.activeElement)

      if (zoomedRef.current) {
        e.preventDefault()
        setIsZoomed(false)
        exitZoom()
        focusDot('g')
        return
      }
      if (!inHero) return
      if (stateRef.current === 'min') {
        e.preventDefault()
        setWindowState('open')
        focusDot('y')
      } else if (stateRef.current === 'closed') {
        e.preventDefault()
        setWindowState('open')
        focusDot('r')
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [exitZoom, focusDot])

  // ——— focus trap while zoomed (mirrors the palette pattern: dots → caret-line) ———
  useEffect(() => {
    if (!isZoomed) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const root = consoleRef.current
      if (!root) return
      const f = root.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      )
      if (!f.length) return
      const first = f[0]
      const last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [isZoomed])

  // ——— guaranteed cleanup: never leak scroll-lock / rAF, even mid-zoom unmount ———
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      if (focusRafRef.current !== null) cancelAnimationFrame(focusRafRef.current)
      if (scrollLockedRef.current) {
        const doc = document.documentElement
        doc.style.overflow = ''
        doc.style.paddingRight = ''
      }
    }
  }, [])

  return {
    windowState,
    isZoomed,
    close,
    minimize,
    zoom,
    restore,
    reopen,
    consoleRef,
    ghostRef,
    barRef,
    dotRefs,
  }
}
