import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Command, CommandContext } from '../types'

type AppContext = Omit<CommandContext, 'printOut' | 'close'>

/** Subsequence fuzzy match (ignores whitespace in the needle). */
function fuzzy(hay: string, needle: string): boolean {
  const h = hay.toLowerCase()
  const n = needle.toLowerCase().replace(/\s+/g, '')
  if (!n) return true
  let hi = 0
  for (let ni = 0; ni < n.length; ni++) {
    hi = h.indexOf(n[ni], hi)
    if (hi === -1) return false
    hi++
  }
  return true
}

export function useCommandPalette(commands: Command[], egg: Command, appCtx: AppContext) {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [output, setOutput] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const lastFocused = useRef<HTMLElement | null>(null)

  const isOpenRef = useRef(isOpen)
  isOpenRef.current = isOpen
  const activeIndexRef = useRef(activeIndex)
  activeIndexRef.current = activeIndex
  const appCtxRef = useRef(appCtx)
  appCtxRef.current = appCtx

  const filtered = useMemo(() => {
    const q = query.trim()
    const pool = commands.slice()
    if (fuzzy('sudo hire', q) && q.length >= 2) pool.push(egg)
    return pool.filter((c) => fuzzy(`${c.label} ${c.keys ?? ''} ${c.desc}`, q))
  }, [query, commands, egg])
  const filteredRef = useRef(filtered)
  filteredRef.current = filtered

  const printOut = useCallback((msg: string) => setOutput(msg), [])

  const close = useCallback(() => {
    setIsOpen(false)
    const el = lastFocused.current
    if (el && typeof el.focus === 'function') el.focus()
  }, [])

  const open = useCallback(() => {
    lastFocused.current = document.activeElement as HTMLElement | null
    setQuery('')
    setOutput('')
    setActiveIndex(0)
    setIsOpen(true)
  }, [])

  const runIndex = useCallback(
    (i: number) => {
      const cmd = filteredRef.current[i]
      if (!cmd) return
      setOutput('')
      cmd.run({ ...appCtxRef.current, printOut, close })
    },
    [printOut, close],
  )

  const onQueryChange = useCallback((value: string) => {
    setQuery(value)
    setOutput('')
    setActiveIndex(0)
  }, [])

  const onInputKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const len = filteredRef.current.length
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        if (len) setActiveIndex((a) => (a + 1) % len)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        if (len) setActiveIndex((a) => (a - 1 + len) % len)
      } else if (e.key === 'Enter') {
        e.preventDefault()
        if (activeIndexRef.current >= 0) runIndex(activeIndexRef.current)
      } else if (e.key === 'Escape') {
        e.preventDefault()
        close()
      }
    },
    [runIndex, close],
  )

  // focus the input shortly after opening
  useEffect(() => {
    if (!isOpen) return
    const id = window.setTimeout(() => inputRef.current?.focus(), 40)
    return () => window.clearTimeout(id)
  }, [isOpen])

  // global ⌘K / Ctrl+K toggle, Esc close, and "just start typing" to open
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if ((e.metaKey || e.ctrlKey) && k === 'k') {
        e.preventDefault()
        if (isOpenRef.current) close()
        else open()
      } else if (e.key === 'Escape' && isOpenRef.current) {
        close()
      } else if (
        !isOpenRef.current &&
        /^[a-z0-9]$/i.test(e.key) &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey
      ) {
        // type-to-open: a printable key with nothing focused opens the palette,
        // seeded with that character — so "type help" genuinely works.
        const el = document.activeElement as HTMLElement | null
        const tag = el?.tagName
        if (tag === 'INPUT' || tag === 'TEXTAREA' || el?.isContentEditable) return
        e.preventDefault()
        open()
        setQuery(e.key)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, close])

  // focus trap while open
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const root = dialogRef.current
      if (!root) return
      const f = root.querySelectorAll<HTMLElement>(
        'input, button, a[href], [tabindex]:not([tabindex="-1"])',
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
  }, [isOpen])

  return {
    isOpen,
    open,
    close,
    query,
    onQueryChange,
    filtered,
    activeIndex,
    setActiveIndex,
    runIndex,
    output,
    inputRef,
    dialogRef,
    onInputKeyDown,
  }
}
