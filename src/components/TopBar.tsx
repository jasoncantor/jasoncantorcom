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
        <a href="#hero" className="brand" aria-label="Jason Cantor — home">
          <svg className="mark" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="2" y="3" width="20" height="18" rx="3" stroke="currentColor" strokeWidth="1.6" />
            <path d="M6 9l3 3-3 3M11 15h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>jason@web</span>
          <span className="path">:~/portfolio</span>
        </a>
        <nav className="topnav" aria-label="Primary">
          <a href="#work" className="desktop-only">build</a>
          <a href="#capabilities" className="desktop-only">capabilities</a>
          <a href="#contact" className="desktop-only">contact</a>
          <button
            type="button"
            className="cmdk-hint"
            onClick={onOpenPalette}
            aria-haspopup="dialog"
            aria-controls="paletteOverlay"
          >
            <span className="hint-label">command</span>
            <kbd>{cmdkLabel}</kbd>
          </button>
          <button
            type="button"
            className="theme-btn"
            onClick={onToggleTheme}
            aria-label="Toggle color theme"
            aria-pressed={theme === 'light'}
          >
            <svg className="moon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M21 12.8A9 9 0 1111.2 3a7 7 0 109.8 9.8z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
            <svg className="sun" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.6" />
              <path d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8L6 18M18 6l1.8-1.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </nav>
      </div>
    </header>
  )
}
