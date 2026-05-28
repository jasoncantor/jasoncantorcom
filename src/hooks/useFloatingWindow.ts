import { useCallback, useEffect, useRef, useState } from 'react'
import type { WindowId } from './useActiveWindow'

/** The three pointer-only resize grips: right edge, bottom edge, bottom-right corner. */
export type GripDir = 'e' | 's' | 'se'

interface Offset {
  x: number
  y: number
}
interface Size {
  w: number
  h: number
}

export interface FloatingWindowOptions {
  /** The element that LIFTS out of flow (.console / .agent-run). */
  windowRef: React.RefObject<HTMLDivElement | null>
  /** Drag handle (.console-bar / .mini-out-head). */
  barRef: React.RefObject<HTMLDivElement | null>
  /** The position:relative slot — used to compute a slot-relative absolute origin. */
  slotRef: React.RefObject<HTMLDivElement | null>
  /** In-flow footprint spacer that freezes the resting box while floating. */
  ghostRef: React.RefObject<HTMLDivElement | null>
  /** Drag/resize live only while this is true (fine pointer + width gate + per-window guards). */
  enabled: boolean
  /** Live reduced-motion flag (reset/nudge always snap; this is read defensively). */
  reducedMotion: boolean
  /** Per-window aria-label for the title bar. */
  barLabel: string
  /** Bring-to-front identity. */
  id: WindowId
  /** Bring-to-front callback (gesture start + bar focus). */
  onActivate: (id: WindowId) => void
  /**
   * Classes that mean "the DOM is owned by something else right now" (zoom FLIP /
   * window-shade / closed strip). When any is present and the hook is disabled, the
   * auto-reset effect drops only the React numbers and leaves the DOM alone.
   */
  ownedClasses: readonly string[]
}

interface BarPointerProps {
  onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void
  onDoubleClick: (e: React.MouseEvent<HTMLDivElement>) => void
  onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => void
  onFocus: () => void
  tabIndex: number
  'aria-label'?: string
}

interface GripPointerProps {
  onPointerDown: (e: React.PointerEvent<HTMLSpanElement>) => void
}

export interface FloatingWindow {
  offset: Offset
  size: Size | null
  isDragging: boolean
  /** True the instant a gesture commits a non-default position OR size (drives .is-floating). */
  isFloating: boolean
  barPointerProps: BarPointerProps
  gripProps: (dir: GripDir) => GripPointerProps
  /** Clears state + paint; safe to call on the same frame as a re-render. */
  reset: () => void
  /** Synchronous imperative DOM clear (lift + transform + size) — call BEFORE any FLIP measure. */
  resetImmediate: () => void
}

// Tunables.
const DRAG_THRESHOLD = 4 // px before a press becomes a drag (preserves plain clicks)
const NUDGE = 8 // arrow-key step
const NUDGE_SHIFT = 24 // Shift+arrow step
const BAR_SAFE_TOP = 0 // bar top can never go above the viewport top
const BAR_SAFE_BOTTOM = 40 // keep at least the full bar height grabbable at the bottom
const BAR_SAFE_X = 64 // keep ~64px of the bar horizontally on-screen
const MIN_W = 320
const MIN_H = 200
const MAX_W_CAP = 1100 // mirrors the zoom width ceiling
const MAX_H_FACTOR = 0.9

/**
 * Config-driven drag + resize + no-reflow float, shared by both windows.
 *
 * NO-REFLOW LIFT: the instant a gesture commits a non-default position OR size, the window
 * goes position:absolute inside its (position:relative) slot and the ghost spacer freezes
 * the resting footprint. From then on DRAG paints a composited translate3d() over the
 * absolute box and RESIZE writes inline custom props (--win-w / --win-h) read by the
 * .is-floating CSS — the slot height is driven entirely by the in-flow ghost, so neither
 * moving nor growing the window can ever reflow the page.
 *
 * This hook is ZOOM-AGNOSTIC; zoom (a position:fixed FLIP) lives entirely in the hero-only
 * useWindowControls and always calls resetImmediate (which clears the lift) BEFORE it measures.
 * All pointer listeners / rAF / pointer-capture are ref-stored and torn down idempotently
 * (StrictMode-safe).
 */
export function useFloatingWindow(opts: FloatingWindowOptions): FloatingWindow {
  const { windowRef, barRef, slotRef, ghostRef } = opts

  const [offset, setOffset] = useState<Offset>({ x: 0, y: 0 })
  const [size, setSize] = useState<Size | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isFloating, setIsFloating] = useState(false)

  // Refs-as-truth so the rAF paint loop never closes over stale state.
  const offsetRef = useRef<Offset>({ x: 0, y: 0 })
  const sizeRef = useRef<Size | null>(null)
  const enabledRef = useRef(opts.enabled)
  enabledRef.current = opts.enabled
  const reducedRef = useRef(opts.reducedMotion)
  reducedRef.current = opts.reducedMotion
  const idRef = useRef(opts.id)
  idRef.current = opts.id
  const onActivateRef = useRef(opts.onActivate)
  onActivateRef.current = opts.onActivate
  const ownedClassesRef = useRef(opts.ownedClasses)
  ownedClassesRef.current = opts.ownedClasses

  // True for the whole floating session; gates the single rest-rect capture so a second
  // gesture (e.g. resize after drag) never re-snapshots a moved/resized box.
  const floatingRef = useRef(false)

  // Cached viewport so the move loop never reads layout.
  const viewportRef = useRef({ w: 0, h: 0 })

  // Drag gesture bookkeeping.
  const startRef = useRef({ x: 0, y: 0, ox: 0, oy: 0 })
  // Resting (un-offset) box, captured ONCE per floating session.
  const restRectRef = useRef({ left: 0, top: 0, width: 0, height: 0 })
  const draggingRef = useRef(false)
  const pointerIdRef = useRef<number | null>(null)
  const latestRef = useRef({ x: 0, y: 0 })
  const rafRef = useRef<number | null>(null)

  // Resize gesture bookkeeping.
  const resizeRef = useRef<{
    dir: GripDir
    startX: number
    startY: number
    startW: number
    startH: number
    pointerId: number
    grip: HTMLSpanElement
  } | null>(null)
  const resizeRafRef = useRef<number | null>(null)
  const resizeLatestRef = useRef({ x: 0, y: 0 })

  const refreshViewport = useCallback(() => {
    viewportRef.current = { w: window.innerWidth, h: window.innerHeight }
  }, [])

  const cancelRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])
  const cancelResizeRaf = useCallback(() => {
    if (resizeRafRef.current !== null) {
      cancelAnimationFrame(resizeRafRef.current)
      resizeRafRef.current = null
    }
  }, [])

  /**
   * Snapshot the resting box ONCE per floating session: left/top RELATIVE TO THE SLOT
   * padding box (so the lifted absolute element occupies the exact pixels it had in flow)
   * plus width AND height (to freeze the ghost footprint). Reads only at the lift moment.
   */
  const captureRestRect = useCallback(() => {
    const el = windowRef.current
    const slot = slotRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const slotRect = slot ? slot.getBoundingClientRect() : { left: 0, top: 0 }
    restRectRef.current = {
      left: rect.left - slotRect.left,
      top: rect.top - slotRect.top,
      width: rect.width,
      height: rect.height,
    }
  }, [windowRef, slotRef])

  /**
   * Lift the window out of flow: pin its absolute origin to the slot-relative rest position
   * and freeze the ghost to the captured footprint. Guarded by floatingRef so it fires once
   * per session. Applies .is-floating synchronously to avoid a one-frame flicker; React then
   * keeps the class consistent from the returned isFloating boolean.
   */
  const enterFloat = useCallback(() => {
    if (floatingRef.current) return
    captureRestRect()
    const el = windowRef.current
    const ghost = ghostRef.current
    const { left, top, width, height } = restRectRef.current
    if (el) {
      el.classList.add('is-floating')
      el.style.position = 'absolute'
      el.style.margin = '0'
      el.style.left = `${left}px`
      el.style.top = `${top}px`
      // Pin the resting width via --win-w so the absolute box doesn't shrink-to-content on lift
      // (no visual jump). The .is-floating CSS reads width:var(--win-w); a resize keeps mutating it.
      // --win-h is left unset so the body grows from its natural height only when the user resizes.
      if (sizeRef.current === null) {
        el.style.setProperty('--win-w', `${Math.round(width)}px`)
      }
    }
    if (ghost) {
      ghost.style.height = `${height}px`
      ghost.style.width = `${width}px`
    }
    floatingRef.current = true
    setIsFloating(true)
  }, [captureRestRect, windowRef, ghostRef])

  /** Clamp a candidate offset (against the CACHED rest rect) so the bar is never fully lost. */
  const clampOffset = useCallback((raw: Offset): Offset => {
    const vw = viewportRef.current.w || window.innerWidth
    const vh = viewportRef.current.h || window.innerHeight
    const slot = slotRef.current
    const slotTop = slot ? slot.getBoundingClientRect().top : 0
    const slotLeft = slot ? slot.getBoundingClientRect().left : 0
    const { left: restLeft, top: restTop, width } = restRectRef.current
    // restLeft/restTop are slot-relative; convert to viewport-relative for clamping.
    const vLeft = restLeft + slotLeft
    const vTop = restTop + slotTop
    // Horizontal: keep at least BAR_SAFE_X on-screen on each side.
    const minX = -(vLeft + width - BAR_SAFE_X)
    const maxX = vw - vLeft - BAR_SAFE_X
    // Vertical: bar top stays in [BAR_SAFE_TOP, vh - BAR_SAFE_BOTTOM].
    const minY = BAR_SAFE_TOP - vTop
    const maxY = vh - BAR_SAFE_BOTTOM - vTop
    return {
      x: Math.min(Math.max(raw.x, minX), maxX),
      y: Math.min(Math.max(raw.y, minY), maxY),
    }
  }, [slotRef])

  const clampSize = useCallback((raw: Size): Size => {
    const vw = viewportRef.current.w || window.innerWidth
    const vh = viewportRef.current.h || window.innerHeight
    const maxW = Math.min(MAX_W_CAP, vw - 32)
    const maxH = Math.round(vh * MAX_H_FACTOR)
    return {
      w: Math.min(Math.max(raw.w, MIN_W), Math.max(MIN_W, maxW)),
      h: Math.min(Math.max(raw.h, MIN_H), Math.max(MIN_H, maxH)),
    }
  }, [])

  const paintOffset = useCallback((o: Offset) => {
    const el = windowRef.current
    if (el) el.style.transform = `translate3d(${o.x}px, ${o.y}px, 0)`
  }, [windowRef])

  // ——— RESET (snaps in both motion modes; no transition is ever attached) ———
  const resetImmediate = useCallback(() => {
    offsetRef.current = { x: 0, y: 0 }
    sizeRef.current = null
    floatingRef.current = false
    const el = windowRef.current
    if (el) {
      el.style.transition = 'none'
      el.style.transform = ''
      el.style.willChange = ''
      el.style.position = ''
      el.style.left = ''
      el.style.top = ''
      el.style.margin = ''
      el.style.removeProperty('--win-w')
      el.style.removeProperty('--win-h')
      el.classList.remove('is-floating')
    }
    const ghost = ghostRef.current
    if (ghost) {
      ghost.style.height = ''
      ghost.style.width = ''
    }
  }, [windowRef, ghostRef])

  const reset = useCallback(() => {
    resetImmediate()
    setOffset({ x: 0, y: 0 })
    setSize(null)
    setIsFloating(false)
  }, [resetImmediate])

  // ——— drag rAF paint ———
  const applyDrag = useCallback(() => {
    rafRef.current = null
    const dx = latestRef.current.x - startRef.current.x
    const dy = latestRef.current.y - startRef.current.y
    const next = clampOffset({ x: startRef.current.ox + dx, y: startRef.current.oy + dy })
    offsetRef.current = next
    paintOffset(next)
  }, [clampOffset, paintOffset])

  const scheduleDrag = useCallback(() => {
    if (rafRef.current !== null) return
    rafRef.current = requestAnimationFrame(applyDrag)
  }, [applyDrag])

  // ——— resize rAF paint ———
  const applyResize = useCallback(() => {
    resizeRafRef.current = null
    const r = resizeRef.current
    const el = windowRef.current
    if (!r || !el) return
    const dx = resizeLatestRef.current.x - r.startX
    const dy = resizeLatestRef.current.y - r.startY
    const wantW = r.dir === 'e' || r.dir === 'se' ? r.startW + dx : r.startW
    const wantH = r.dir === 's' || r.dir === 'se' ? r.startH + dy : r.startH
    const clamped = clampSize({ w: wantW, h: wantH })
    sizeRef.current = clamped
    el.style.setProperty('--win-w', `${clamped.w}px`)
    el.style.setProperty('--win-h', `${clamped.h}px`)
  }, [windowRef, clampSize])

  const scheduleResize = useCallback(() => {
    if (resizeRafRef.current !== null) return
    resizeRafRef.current = requestAnimationFrame(applyResize)
  }, [applyResize])

  // ——— window-level drag move/end (bound only for the duration of a gesture) ———
  const onWindowPointerMove = useCallback(
    (e: PointerEvent) => {
      if (pointerIdRef.current === null || e.pointerId !== pointerIdRef.current) return
      latestRef.current = { x: e.clientX, y: e.clientY }
      if (!draggingRef.current) {
        const dx = e.clientX - startRef.current.x
        const dy = e.clientY - startRef.current.y
        if (Math.hypot(dx, dy) <= DRAG_THRESHOLD) return
        // Cross the threshold → commit to a drag → lift out of flow (once per session).
        draggingRef.current = true
        enterFloat()
        const bar = barRef.current
        if (bar) {
          try {
            bar.setPointerCapture(e.pointerId)
          } catch {
            // capture can throw if the pointer already ended; safe to ignore
          }
        }
        const el = windowRef.current
        if (el) {
          el.classList.add('is-dragging')
          el.style.willChange = 'transform'
          el.style.transition = 'none'
        }
        setIsDragging(true)
      }
      e.preventDefault() // kill text selection once dragging is active
      scheduleDrag()
    },
    [barRef, windowRef, scheduleDrag, enterFloat],
  )

  const teardownDragListeners = useRef<() => void>(() => {})

  const endDrag = useCallback(() => {
    cancelRaf()
    const wasDragging = draggingRef.current
    const bar = barRef.current
    if (bar && pointerIdRef.current !== null) {
      try {
        if (bar.hasPointerCapture(pointerIdRef.current)) bar.releasePointerCapture(pointerIdRef.current)
      } catch {
        // ignore
      }
    }
    draggingRef.current = false
    pointerIdRef.current = null
    teardownDragListeners.current()
    if (wasDragging) {
      const el = windowRef.current
      if (el) {
        el.classList.remove('is-dragging')
        el.style.willChange = ''
      }
      setOffset(offsetRef.current)
      setIsDragging(false)
    }
  }, [barRef, cancelRaf, windowRef])

  const onBarPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!enabledRef.current) return
      if (e.button !== 0 || !e.isPrimary) return
      // Never start a drag from a control / link / kbd / resize grip.
      const target = e.target as HTMLElement
      if (target.closest('button, a, kbd, [role="button"], [data-no-drag]')) return

      onActivateRef.current(idRef.current) // bring-to-front on grab
      draggingRef.current = false
      pointerIdRef.current = e.pointerId
      refreshViewport()
      startRef.current = {
        x: e.clientX,
        y: e.clientY,
        ox: offsetRef.current.x,
        oy: offsetRef.current.y,
      }
      latestRef.current = { x: e.clientX, y: e.clientY }
      // isDragging flips true only once the 4px threshold is crossed (in onWindowPointerMove),
      // so a plain click never triggers a render, the lift, or the .is-dragging class.

      // Bind window listeners for the gesture; ref-stored teardown for StrictMode safety.
      const move = onWindowPointerMove
      const up = () => endDrag()
      const cancel = () => endDrag()
      const lost = () => endDrag()
      window.addEventListener('pointermove', move, { passive: false })
      window.addEventListener('pointerup', up)
      window.addEventListener('pointercancel', cancel)
      const bar = barRef.current
      bar?.addEventListener('lostpointercapture', lost)
      teardownDragListeners.current = () => {
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerup', up)
        window.removeEventListener('pointercancel', cancel)
        bar?.removeEventListener('lostpointercapture', lost)
        teardownDragListeners.current = () => {}
      }
      // NOTE: no setPointerCapture / preventDefault here — preserves plain clicks
      // and the existing bar-click-to-restore until the 4px threshold is crossed.
    },
    [barRef, refreshViewport, onWindowPointerMove, endDrag],
  )

  const onBarDoubleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!enabledRef.current) return
      const target = e.target as HTMLElement
      if (target.closest('button, a, kbd, [role="button"], [data-no-drag]')) return
      reset()
    },
    [reset],
  )

  const onBarFocus = useCallback(() => {
    if (!enabledRef.current) return
    onActivateRef.current(idRef.current)
  }, [])

  const nudge = useCallback(
    (dx: number, dy: number) => {
      refreshViewport()
      enterFloat() // a keyboard nudge also lifts out of flow (once per session)
      const next = clampOffset({ x: offsetRef.current.x + dx, y: offsetRef.current.y + dy })
      offsetRef.current = next
      const el = windowRef.current
      if (el) el.style.transition = 'none'
      paintOffset(next)
      setOffset(next)
    },
    [enterFloat, clampOffset, windowRef, paintOffset, refreshViewport],
  )

  const onBarKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (!enabledRef.current) return
      const step = e.shiftKey ? NUDGE_SHIFT : NUDGE
      switch (e.key) {
        case 'Home':
        case '0':
          e.preventDefault()
          reset()
          return
        case 'ArrowUp':
          e.preventDefault()
          nudge(0, -step)
          return
        case 'ArrowDown':
          e.preventDefault()
          nudge(0, step)
          return
        case 'ArrowLeft':
          e.preventDefault()
          nudge(-step, 0)
          return
        case 'ArrowRight':
          e.preventDefault()
          nudge(step, 0)
          return
        default:
          return
      }
    },
    [nudge, reset],
  )

  // ——— resize gesture ———
  const teardownResizeListeners = useRef<() => void>(() => {})

  const endResize = useCallback(() => {
    cancelResizeRaf()
    const r = resizeRef.current
    if (r) {
      try {
        if (r.grip.hasPointerCapture(r.pointerId)) r.grip.releasePointerCapture(r.pointerId)
      } catch {
        // ignore
      }
      document.body.classList.remove(`resizing-${r.dir}`)
    }
    resizeRef.current = null
    teardownResizeListeners.current()
    if (sizeRef.current) setSize(sizeRef.current)
  }, [cancelResizeRaf])

  const onResizePointerMove = useCallback(
    (e: PointerEvent) => {
      const r = resizeRef.current
      if (!r || e.pointerId !== r.pointerId) return
      e.preventDefault()
      resizeLatestRef.current = { x: e.clientX, y: e.clientY }
      scheduleResize()
    },
    [scheduleResize],
  )

  const onGripPointerDown = useCallback(
    (dir: GripDir) => (e: React.PointerEvent<HTMLSpanElement>) => {
      if (!enabledRef.current) return
      if (e.button !== 0 || !e.isPrimary) return
      e.stopPropagation() // belt-and-suspenders with data-no-drag
      const el = windowRef.current
      if (!el) return
      onActivateRef.current(idRef.current) // bring-to-front on grip grab
      refreshViewport()
      // Capture the resting box (slot-relative origin + footprint) BEFORE lifting, then lift.
      const rect = el.getBoundingClientRect()
      enterFloat()
      const grip = e.currentTarget
      try {
        grip.setPointerCapture(e.pointerId)
      } catch {
        // ignore
      }
      resizeRef.current = {
        dir,
        startX: e.clientX,
        startY: e.clientY,
        startW: rect.width,
        startH: rect.height,
        pointerId: e.pointerId,
        grip,
      }
      resizeLatestRef.current = { x: e.clientX, y: e.clientY }
      document.body.classList.add(`resizing-${dir}`)

      const move = onResizePointerMove
      const up = () => endResize()
      const cancel = () => endResize()
      const lost = () => endResize()
      window.addEventListener('pointermove', move, { passive: false })
      window.addEventListener('pointerup', up)
      window.addEventListener('pointercancel', cancel)
      grip.addEventListener('lostpointercapture', lost)
      teardownResizeListeners.current = () => {
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerup', up)
        window.removeEventListener('pointercancel', cancel)
        grip.removeEventListener('lostpointercapture', lost)
        teardownResizeListeners.current = () => {}
      }
    },
    [windowRef, refreshViewport, onResizePointerMove, endResize, enterFloat],
  )

  const gripProps = useCallback(
    (dir: GripDir): GripPointerProps => ({ onPointerDown: onGripPointerDown(dir) }),
    [onGripPointerDown],
  )

  // ——— auto-reset whenever drag/resize becomes disabled (zoom/min/close/media-query) ———
  // When a "DOM-owned" class is present (zoom FLIP / window-shade / closed strip), the FLIP or
  // CSS owns the element's transform/display; we only drop the React numbers. Otherwise (e.g. the
  // fine-pointer/width media query disabling) resetImmediate is the sole cleaner. In both cases the
  // synchronous onBeforeStateChange already cleared the lift before any FLIP measure (hero).
  useEffect(() => {
    if (!opts.enabled) {
      const el = windowRef.current
      const owned = ownedClassesRef.current.some((c) => el?.classList.contains(c))
      if (!owned) resetImmediate()
      else {
        // FLIP/shade owns the DOM right now; just drop the committed numbers.
        offsetRef.current = { x: 0, y: 0 }
        sizeRef.current = null
        floatingRef.current = false
      }
      setOffset({ x: 0, y: 0 })
      setSize(null)
      setIsFloating(false)
    }
  }, [opts.enabled, windowRef, resetImmediate])

  // ——— viewport listeners: keep a live committed offset on-screen ———
  useEffect(() => {
    refreshViewport()
    const onResize = () => {
      refreshViewport()
      // Re-clamp any committed offset so a shrunk/rotated viewport can't strand the bar.
      if (offsetRef.current.x !== 0 || offsetRef.current.y !== 0) {
        const next = clampOffset(offsetRef.current)
        if (next.x !== offsetRef.current.x || next.y !== offsetRef.current.y) {
          offsetRef.current = next
          const el = windowRef.current
          if (el && !draggingRef.current) {
            el.style.transition = 'none'
            paintOffset(next)
          }
          setOffset(next)
        }
      }
    }
    window.addEventListener('resize', onResize)
    window.addEventListener('orientationchange', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('orientationchange', onResize)
    }
  }, [clampOffset, windowRef, paintOffset, refreshViewport])

  // ——— guaranteed teardown: never leak rAF / capture / body class / listeners / lift ———
  useEffect(() => {
    // Snapshot the persistent nodes at setup; same nodes at cleanup time.
    const el = windowRef.current
    return () => {
      cancelRaf()
      cancelResizeRaf()
      teardownDragListeners.current()
      teardownResizeListeners.current()
      if (el) {
        el.classList.remove('is-dragging')
        el.style.willChange = ''
      }
      document.body.classList.remove('resizing-e', 'resizing-s', 'resizing-se')
    }
  }, [cancelRaf, cancelResizeRaf, windowRef])

  return {
    offset,
    size,
    isDragging,
    isFloating,
    barPointerProps: {
      onPointerDown: onBarPointerDown,
      onDoubleClick: onBarDoubleClick,
      onKeyDown: onBarKeyDown,
      onFocus: onBarFocus,
      tabIndex: opts.enabled ? 0 : -1,
      'aria-label': opts.enabled ? opts.barLabel : undefined,
    },
    gripProps,
    reset,
    resetImmediate,
  }
}
