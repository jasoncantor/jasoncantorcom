import { useCallback, useMemo } from 'react'
import { TopBar } from './components/TopBar'
import { Hero } from './components/Hero'
import { WhatIBuild } from './components/WhatIBuild'
import { Capabilities } from './components/Capabilities'
import { FieldNote } from './components/FieldNote'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'
import { CommandPalette } from './components/CommandPalette'
import { useTheme } from './hooks/useTheme'
import { useReducedMotion } from './hooks/useReducedMotion'
import { usePlatform } from './hooks/usePlatform'
import { useAgentRun } from './hooks/useAgentRun'
import { useCommandPalette } from './hooks/useCommandPalette'
import { copyText } from './hooks/useCopyEmail'
import { COMMANDS, EGG } from './data/commands'
import { EMAIL, SOCIAL_LINKS } from './data/contact'

function App() {
  const { theme, toggleTheme } = useTheme()
  const reducedMotion = useReducedMotion()
  const { cmdkLabel } = usePlatform()
  const agent = useAgentRun(reducedMotion)

  const scrollToId = useCallback(
    (id: string) => {
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' })
    },
    [reducedMotion],
  )

  const appCtx = useMemo(
    () => ({
      scrollToId,
      toggleTheme,
      copyEmail: () => copyText(EMAIL),
      replayRun: agent.replay,
    }),
    [scrollToId, toggleTheme, agent.replay],
  )

  const palette = useCommandPalette(COMMANDS, EGG, appCtx)

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <TopBar
        theme={theme}
        cmdkLabel={cmdkLabel}
        onToggleTheme={toggleTheme}
        onOpenPalette={palette.open}
      />
      <main id="main" tabIndex={-1}>
        <Hero />
        <WhatIBuild agent={agent} />
        <Capabilities />
        <FieldNote />
        <Contact email={EMAIL} socialLinks={SOCIAL_LINKS} />
      </main>
      <Footer />
      <CommandPalette palette={palette} />
    </>
  )
}

export default App
