import type { Command } from '../types'

const EMAIL = 'hi@jasoncantor.com'

/** Command-palette entries. `run` receives its callbacks at invocation time. */
export const COMMANDS: Command[] = [
  {
    id: 'whoami',
    label: 'whoami',
    group: 'Navigate',
    desc: 'jump to intro',
    icon: 'user',
    run: (ctx) => {
      ctx.scrollToId('hero')
      ctx.close()
    },
  },
  {
    id: 'build',
    label: 'build',
    group: 'Navigate',
    keys: 'work what i build projects output',
    desc: 'what I build',
    icon: 'doc',
    run: (ctx) => {
      ctx.scrollToId('work')
      ctx.close()
    },
  },
  {
    id: 'run',
    label: 'run demo',
    group: 'Navigate',
    keys: 'agent run replay demo eval cost output',
    desc: 'replay the agent run',
    icon: 'pulse',
    run: (ctx) => {
      ctx.close()
      ctx.scrollToId('agentRun')
      ctx.replayRun()
    },
  },
  {
    id: 'skills',
    label: 'skills',
    group: 'Navigate',
    keys: 'capabilities manifest stack',
    desc: 'capabilities',
    icon: 'grid',
    run: (ctx) => {
      ctx.scrollToId('capabilities')
      ctx.close()
    },
  },
  {
    id: 'capabilities',
    label: 'capabilities',
    group: 'Navigate',
    keys: 'skills manifest',
    desc: 'the manifest',
    icon: 'grid',
    run: (ctx) => {
      ctx.scrollToId('capabilities')
      ctx.close()
    },
  },
  {
    id: 'contact',
    label: 'contact',
    group: 'Navigate',
    keys: 'email reach hire',
    desc: 'get in touch',
    icon: 'mail',
    run: (ctx) => {
      ctx.scrollToId('contact')
      ctx.close()
    },
  },
  {
    id: 'copy-email',
    label: 'copy email',
    group: 'Actions',
    keys: 'clipboard hi',
    desc: '→ clipboard',
    icon: 'copy',
    run: (ctx) => {
      ctx.copyEmail()
      ctx.printOut(`// copied — ${EMAIL}`)
    },
  },
  {
    id: 'theme',
    label: 'theme',
    group: 'Actions',
    keys: 'dark light toggle mode',
    desc: 'toggle dark/light',
    icon: 'moon',
    run: (ctx) => {
      ctx.toggleTheme()
      ctx.printOut('// theme toggled')
    },
  },
  {
    id: 'help',
    label: 'help',
    group: 'Actions',
    keys: 'commands list',
    desc: 'list commands',
    icon: 'help',
    run: (ctx) => {
      ctx.printOut(
        '// commands: whoami · build · run demo · skills · contact · copy email · theme · (try: sudo hire)',
      )
    },
  },
]

/** Discoverable easter egg — only surfaces when the user types toward "sudo hire". */
export const EGG: Command = {
  id: 'sudo-hire',
  label: 'sudo hire',
  group: '—',
  keys: 'easter egg hire jason',
  desc: 'elevated request',
  icon: 'spark',
  run: (ctx) => {
    ctx.printOut(
      "// access granted — Jason ships AI people trust, and trains the humans around it. Let's talk: " +
        EMAIL,
    )
  },
}
