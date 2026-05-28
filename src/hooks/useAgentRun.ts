import { useCallback, useEffect, useRef, useState } from 'react'
import type { EvalStatus, Profile, ProviderKey, RunStep } from '../types'
import { PROFILES, STEP_VERBS } from '../data/profiles'
import { useFloatingWindow } from './useFloatingWindow'
import type { FloatingWindow } from './useFloatingWindow'
import { useFinePointer } from './useFinePointer'
import { bringToFront, useActiveWindow } from './useActiveWindow'

type DotState = EvalStatus | 'pending'

export interface AgentRunState {
  /** In-flow slot — IntersectionObserver target (always at resting height via the ghost). */
  slotRef: React.RefObject<HTMLDivElement | null>
  /** The .agent-run window element that the float hook lifts out of flow. */
  floatRef: React.RefObject<HTMLDivElement | null>
  /** In-flow footprint spacer that freezes the resting box while floating. */
  ghostRef: React.RefObject<HTMLDivElement | null>
  /** The .mini-out-head drag handle. */
  barRef: React.RefObject<HTMLDivElement | null>
  profile: Profile
  prompt: string
  steps: RunStep[]
  thinkingVisible: boolean
  outputVisible: boolean
  evalStatuses: DotState[]
  activeProviders: ProviderKey[]
  cost: number
  replay: () => void
  // ——— window-control state (local, mirrors the hero dots) ———
  userClosed: boolean
  userCollapsed: boolean
  close: () => void
  reopen: () => void
  toggleCollapse: () => void
  // ——— drag / resize / float ———
  drag: FloatingWindow
  /** Drag/resize affordances are live (fine pointer + open + not minimized). */
  dragEnabled: boolean
  /** True once a gesture commits a non-default position/size (drives .is-floating). */
  isFloating: boolean
  /** This window is the most-recently-focused floating window (section z bump). */
  isActive: boolean
  /** Focus targets for a11y focus-return on close/reopen. */
  closeDotRef: React.RefObject<HTMLButtonElement | null>
  reopenBtnRef: React.RefObject<HTMLButtonElement | null>
}

const AGENT_BAR_LABEL =
  'Agent run title bar — drag to move, arrow keys to nudge, double-click or press 0 / Home to reset position'

// The agent has no zoom; CSS owns the DOM only in the window-shade / closed-strip states.
const AGENT_OWNED_CLASSES = ['is-min', 'is-closed'] as const

/**
 * The agent-run state machine. Initial state is a fully-resolved deterministic profile
 * so the first paint is complete (no layout shift). On autoplay/replay it animates a
 * random, non-repeating profile and shows both providers being used.
 *
 * It is ALSO a draggable/resizable/no-reflow floating window (same shared useFloatingWindow
 * as the hero, minus zoom). The IntersectionObserver observes the IN-FLOW slot (never the
 * lifted panel), so scroll-triggered autoplay fires regardless of float state.
 */
export function useAgentRun(reducedMotion: boolean): AgentRunState {
  const slotRef = useRef<HTMLDivElement | null>(null)
  const floatRef = useRef<HTMLDivElement | null>(null)
  const ghostRef = useRef<HTMLDivElement | null>(null)
  const barRef = useRef<HTMLDivElement | null>(null)
  const closeDotRef = useRef<HTMLButtonElement | null>(null)
  const reopenBtnRef = useRef<HTMLButtonElement | null>(null)

  const [profile, setProfile] = useState<Profile>(PROFILES[0])
  const [prompt, setPrompt] = useState(PROFILES[0].prompt)
  const [steps, setSteps] = useState<RunStep[]>([])
  const [thinkingVisible, setThinkingVisible] = useState(false)
  const [outputVisible, setOutputVisible] = useState(true)
  const [evalStatuses, setEvalStatuses] = useState<DotState[]>(() =>
    PROFILES[0].evals.map((e) => e.status),
  )
  const [activeProviders, setActiveProviders] = useState<ProviderKey[]>(['claude', 'openai'])
  const [cost, setCost] = useState(PROFILES[0].cost)

  // Window-control state (local; mirrors the hero dots: minimize = window-shade, close = strip).
  const [userCollapsed, setUserCollapsed] = useState(false)
  const [userClosed, setUserClosed] = useState(false)

  const timers = useRef<number[]>([])
  const raf = useRef<number | null>(null)
  const lastIndex = useRef(0)
  const played = useRef(false)
  const reducedRef = useRef(reducedMotion)
  reducedRef.current = reducedMotion

  // ——— window: fine-pointer gate + float hook + bring-to-front ———
  const isFinePointer = useFinePointer()
  const isActive = useActiveWindow('agent')
  const dragEnabled = isFinePointer && !userClosed && !userCollapsed

  const drag = useFloatingWindow({
    windowRef: floatRef,
    barRef,
    slotRef,
    ghostRef,
    enabled: dragEnabled,
    reducedMotion,
    barLabel: AGENT_BAR_LABEL,
    id: 'agent',
    onActivate: bringToFront,
    ownedClasses: AGENT_OWNED_CLASSES,
  })

  // ——— a11y focus-return (StrictMode-safe via a ref'd rAF) ———
  const focusRaf = useRef<number | null>(null)
  const focusSoon = useCallback((el: HTMLElement | null) => {
    if (focusRaf.current !== null) cancelAnimationFrame(focusRaf.current)
    focusRaf.current = requestAnimationFrame(() => {
      focusRaf.current = null
      el?.focus()
    })
  }, [])

  // Clear the float lift SYNCHRONOUSLY before collapsing/closing — mirrors the hero's
  // beforeChangeRef bridge. Without this the auto-reset effect's `owned` branch (is-min /
  // is-closed present once React commits the class) would skip resetImmediate and strand the
  // inline position:absolute / transform / --win-w on the panel (and the frozen ghost), leaving
  // a minimized/closed agent detached at the dragged offset with an empty gap below.
  const resetImmediate = drag.resetImmediate

  const close = useCallback(() => {
    resetImmediate()
    setUserClosed(true)
    focusSoon(reopenBtnRef.current)
  }, [resetImmediate, focusSoon])

  const reopen = useCallback(() => {
    setUserClosed(false)
    focusSoon(closeDotRef.current)
  }, [focusSoon])

  const toggleCollapse = useCallback(() => {
    resetImmediate()
    setUserCollapsed((v) => !v)
  }, [resetImmediate])

  const clearTimers = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
    if (raf.current !== null) {
      cancelAnimationFrame(raf.current)
      raf.current = null
    }
  }, [])

  const pickIndex = useCallback(() => {
    if (PROFILES.length <= 1) return 0
    let idx = lastIndex.current
    while (idx === lastIndex.current) idx = Math.floor(Math.random() * PROFILES.length)
    lastIndex.current = idx
    return idx
  }, [])

  const resolveRun = useCallback(() => {
    const p = PROFILES[pickIndex()]
    setProfile(p)
    setPrompt(p.prompt)
    setSteps([])
    setThinkingVisible(false)
    setOutputVisible(true)
    setEvalStatuses(p.evals.map((e) => e.status))
    setActiveProviders(['claude', 'openai'])
    setCost(p.cost)
  }, [pickIndex])

  const replay = useCallback(() => {
    clearTimers()
    if (reducedRef.current) {
      resolveRun()
      return
    }
    const p = PROFILES[pickIndex()]
    const order: ProviderKey[] =
      Math.random() < 0.5 ? ['claude', 'openai'] : ['openai', 'claude']

    // reset to pre-run state
    setProfile(p)
    setPrompt('')
    setSteps([])
    setThinkingVisible(false)
    setOutputVisible(false)
    setEvalStatuses(p.evals.map(() => 'pending'))
    setActiveProviders([])
    setCost(0)

    const push = (id: number) => timers.current.push(id)

    const countCost = (target: number) => {
      let start: number | null = null
      const dur = 900
      const frame = (ts: number) => {
        if (start === null) start = ts
        const pr = Math.min((ts - start) / dur, 1)
        setCost(target * pr)
        if (pr < 1) raf.current = requestAnimationFrame(frame)
      }
      raf.current = requestAnimationFrame(frame)
    }

    const revealOutput = () => {
      setThinkingVisible(false)
      setOutputVisible(true)
      setActiveProviders(['claude', 'openai'])
      p.evals.forEach((e, idx) => {
        push(
          window.setTimeout(() => {
            setEvalStatuses((arr) => arr.map((v, k) => (k === idx ? e.status : v)))
          }, 200 + idx * 180),
        )
      })
      setCost(0)
      countCost(p.cost)
    }

    const revealStep = (stepIdx: number) => {
      if (stepIdx >= STEP_VERBS.length) {
        push(window.setTimeout(revealOutput, 480))
        return
      }
      const provider = order[stepIdx % order.length]
      setSteps((s) => [...s, { verb: STEP_VERBS[stepIdx], provider, done: false }])
      setActiveProviders([provider])
      push(
        window.setTimeout(() => {
          setSteps((s) => s.map((st, k) => (k === stepIdx ? { ...st, done: true } : st)))
          revealStep(stepIdx + 1)
        }, 740),
      )
    }

    let i = 0
    const type = () => {
      if (i <= p.prompt.length) {
        setPrompt(p.prompt.slice(0, i))
        i += 1
        push(window.setTimeout(type, 18 + Math.random() * 9))
      } else {
        setThinkingVisible(true)
        revealStep(0)
      }
    }
    type()
  }, [clearTimers, pickIndex, resolveRun])

  // autoplay once when scrolled into view (or resolve instantly under reduced motion).
  // Observes the ALWAYS-IN-FLOW slot (held at resting height by the ghost while floating),
  // never the lifted panel, so autoplay fires on scroll regardless of float state.
  useEffect(() => {
    const el = slotRef.current
    if (!el) return
    if (reducedMotion) {
      resolveRun()
      return
    }
    if (!('IntersectionObserver' in window)) {
      replay()
      return () => clearTimers()
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && !played.current) {
            played.current = true
            replay()
            io.disconnect()
          }
        })
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      clearTimers()
    }
  }, [reducedMotion, replay, resolveRun, clearTimers])

  // tear down any pending work on unmount
  useEffect(() => () => clearTimers(), [clearTimers])
  useEffect(
    () => () => {
      if (focusRaf.current !== null) cancelAnimationFrame(focusRaf.current)
    },
    [],
  )

  return {
    slotRef,
    floatRef,
    ghostRef,
    barRef,
    profile,
    prompt,
    steps,
    thinkingVisible,
    outputVisible,
    evalStatuses,
    activeProviders,
    cost,
    replay,
    userClosed,
    userCollapsed,
    close,
    reopen,
    toggleCollapse,
    drag,
    dragEnabled,
    isFloating: drag.isFloating,
    isActive,
    closeDotRef,
    reopenBtnRef,
  }
}
