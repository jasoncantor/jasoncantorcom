import { useEffect, useRef, useState } from 'react'

interface Options {
  startDelay?: number
  minMs?: number
  maxMs?: number
  reducedMotion?: boolean
}

/** Types a phrase out character-by-character with light jitter; instant under reduced motion. */
export function useTypeOn(
  phrase: string,
  { startDelay = 0, minMs = 18, maxMs = 24, reducedMotion = false }: Options = {},
): { text: string; done: boolean } {
  const [text, setText] = useState(reducedMotion ? phrase : '')
  const [done, setDone] = useState(reducedMotion)
  const timer = useRef<number | null>(null)

  useEffect(() => {
    if (reducedMotion) {
      setText(phrase)
      setDone(true)
      return
    }
    setText('')
    setDone(false)
    let i = 0
    const step = () => {
      if (i <= phrase.length) {
        setText(phrase.slice(0, i))
        i += 1
        timer.current = window.setTimeout(step, minMs + Math.random() * (maxMs - minMs))
      } else {
        setDone(true)
      }
    }
    timer.current = window.setTimeout(step, startDelay)
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [phrase, reducedMotion, startDelay, minMs, maxMs])

  return { text, done }
}
