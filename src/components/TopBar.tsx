import type { Theme } from '../types'

interface Props {
  theme: Theme
  cmdkLabel: string
  onToggleTheme: () => void
  onOpenPalette: () => void
}

export function TopBar({ theme, cmdkLabel, onToggleTheme, onOpenPalette }: Props) {
  return (
    <header className="topbar">
      <div className="wrap topbar-inner">
        <a href="#hero" className="brand" aria-label="Jason Cantor — home"><span className="brand-monogram" aria-hidden="true">JC<span>/</span></span><span>Jason Cantor<span className="brand-subtitle">Engineer &amp; systems builder</span></span></a>
        <nav className="topnav" aria-label="Primary">
          <a href="#work" className="nav-work">Work</a>
          <a href="#capabilities" className="desktop-only">Toolkit</a>
          <a href="#contact" className="nav-contact">Get in touch <span aria-hidden="true">↗</span></a>
          <span className="nav-divider" aria-hidden="true" />
          <button type="button" className="cmdk-hint" onClick={onOpenPalette} aria-label={`Open command palette (${cmdkLabel})`} aria-haspopup="dialog" aria-controls="paletteOverlay">
            <kbd>{cmdkLabel}</kbd>
            <svg className="command-search" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="1.5" /><path d="m16 16 5 5" stroke="currentColor" strokeWidth="1.5" /></svg>
          </button>
          <button type="button" className="theme-btn" onClick={onToggleTheme} aria-label="Toggle color theme" aria-pressed={theme === 'light'}>
            <svg className="moon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 109.8 9.8z" stroke="currentColor" strokeWidth="1.5" /></svg>
            <svg className="sun" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5" stroke="currentColor" strokeWidth="1.5" /></svg>
          </button>
        </nav>
      </div>
    </header>
  )
}
