import { useSyncExternalStore } from 'react'

/** The two floating windows on the page. */
export type WindowId = 'hero' | 'agent'

/**
 * A tiny module-level store for "which floating window was most recently grabbed/focused".
 * With only two consumers a global is simpler than a context provider, and React's
 * useSyncExternalStore keeps it StrictMode-safe (subscribe/unsubscribe are idempotent).
 *
 * The active window's SECTION gets a z-index bump so it paints above the other floating
 * window — bring-to-front must ride on the section (each section is its own stacking
 * context via .wrap{z-index:1}), so an inner window z can never cross sections.
 */
let active: WindowId | null = null
const listeners = new Set<() => void>()

export function bringToFront(id: WindowId): void {
  if (active === id) return
  active = id
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot(): WindowId | null {
  return active
}

/** Subscribe a window to the shared active-window store; returns whether THIS id is active. */
export function useActiveWindow(id: WindowId): boolean {
  const current = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  return current === id
}
