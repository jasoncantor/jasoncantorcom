import { useCallback, useRef } from 'react'
import { useWindowControls } from './useWindowControls'
import type { WindowControls } from './useWindowControls'
import { useFloatingWindow } from './useFloatingWindow'
import type { FloatingWindow } from './useFloatingWindow'
import { useFinePointer } from './useFinePointer'
import { bringToFront, useActiveWindow } from './useActiveWindow'

export interface ConsoleWindow extends WindowControls {
  drag: FloatingWindow
  /** position:relative slot, for the float hook's slot-relative absolute origin. */
  slotRef: React.RefObject<HTMLDivElement | null>
  /** Drag/resize affordances are live (fine pointer + open + not zoomed). */
  dragEnabled: boolean
  /** This window is the most-recently-focused floating window (section z bump). */
  isActive: boolean
}

const CONSOLE_BAR_LABEL =
  'Console window title bar — drag to move, arrow keys to nudge, double-click or press 0 / Home to reset position'

const HERO_OWNED_CLASSES = ['is-zoomed', 'is-min', 'is-closed'] as const

/**
 * Thin composition layer: owns useWindowControls (sole owner of windowState/isZoomed/FLIP)
 * and useFloatingWindow (drag + resize + no-reflow float), computes the fine-pointer + width
 * gate live, and resolves the inter-hook ordering (controls must clear the float BEFORE it
 * measures, but the float hook needs the controls' state to compute `enabled`). The cycle is
 * broken by storing the float layer's resetImmediate in a ref and handing controls a stable
 * callback that calls it.
 */
export function useConsoleWindow(reducedMotion: boolean): ConsoleWindow {
  const isFinePointer = useFinePointer()
  const isActive = useActiveWindow('hero')
  const slotRef = useRef<HTMLDivElement | null>(null)

  // Stable bridge: controls call this as onBeforeStateChange; it forwards to the live
  // drag.resetImmediate stored in a ref (which doesn't exist yet at this call site).
  const resetImmediateRef = useRef<() => void>(() => {})
  const onBeforeStateChange = useCallback(() => {
    resetImmediateRef.current()
  }, [])

  const controls = useWindowControls(reducedMotion, { onBeforeStateChange })

  const dragEnabled = controls.windowState === 'open' && !controls.isZoomed && isFinePointer

  const drag = useFloatingWindow({
    windowRef: controls.consoleRef,
    barRef: controls.barRef,
    slotRef,
    ghostRef: controls.ghostRef,
    enabled: dragEnabled,
    reducedMotion,
    barLabel: CONSOLE_BAR_LABEL,
    id: 'hero',
    onActivate: bringToFront,
    ownedClasses: HERO_OWNED_CLASSES,
  })

  // Keep the bridge pointed at the current resetImmediate (clears the float before the zoom FLIP).
  resetImmediateRef.current = drag.resetImmediate

  return { ...controls, drag, slotRef, dragEnabled, isActive }
}
