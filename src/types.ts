export type Theme = 'dark' | 'light'
export type ProviderKey = 'claude' | 'openai'
export type EvalStatus = 'ok' | 'watch'
export type IconName =
  | 'user' | 'doc' | 'grid' | 'pulse'
  | 'mail' | 'copy' | 'moon' | 'help' | 'spark'

/** One synthetic evaluation-check row. */
export interface EvalCheck {
  status: EvalStatus // 'ok' -> "pass", 'watch' -> "watch"
  label: string
}

/** A synthetic, illustrative agent-run result. Never real data. */
export interface Profile {
  prompt: string
  grade: string // "A−", "B+", …
  note: string // "strong alignment"
  band: string // "Tier 4 / 6"
  tier: number // 1..6 — drives the band bar
  sources: number
  cost: number // dollars, e.g. 0.0042
  steps: string[] // suggested next steps
  evals: EvalCheck[]
}

/** Callbacks handed to a command's `run` at invocation time (avoids circular wiring). */
export interface CommandContext {
  scrollToId: (id: string) => void
  toggleTheme: () => void
  copyEmail: () => void
  replayRun: () => void
  printOut: (msg: string) => void
  close: () => void
}

/** A command-palette entry. */
export interface Command {
  id: string
  label: string
  group: string // "Navigate" | "Actions" | "—"
  desc: string
  icon: IconName
  keys?: string // extra fuzzy-match keywords
  run: (ctx: CommandContext) => void
}

/** Capability card group (§02). */
export interface CapabilityGroup {
  index: string // "[01]"
  title: string
  items: string[]
}

/** Runtime state of one streamed reasoning step in the agent run. */
export interface RunStep {
  verb: string
  provider: ProviderKey
  done: boolean
}
