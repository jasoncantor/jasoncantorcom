import { Fragment, useEffect } from 'react'
import type { useCommandPalette } from '../hooks/useCommandPalette'
import { Icon } from './Icon'

type PaletteApi = ReturnType<typeof useCommandPalette>

export function CommandPalette({ palette }: { palette: PaletteApi }) {
  const { isOpen, activeIndex, filtered } = palette

  // keep the active option scrolled into view
  useEffect(() => {
    if (!isOpen) return
    document.getElementById(`pal-opt-${activeIndex}`)?.scrollIntoView({ block: 'nearest' })
  }, [isOpen, activeIndex])

  if (!isOpen) return null

  return (
    <div
      className="palette-overlay open"
      id="paletteOverlay"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) palette.close()
      }}
    >
      <div className="palette" role="dialog" aria-modal="true" aria-label="Command palette" ref={palette.dialogRef}>
        <div className="palette-input-row">
          <span className="sigil" aria-hidden="true">{'>'}</span>
          <input
            ref={palette.inputRef}
            type="text"
            value={palette.query}
            onChange={(e) => palette.onQueryChange(e.target.value)}
            onKeyDown={palette.onInputKeyDown}
            placeholder="Type a command…  (whoami, build, copy email, theme, help)"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label="Command palette filter"
            aria-controls="paletteList"
            aria-expanded
            role="combobox"
            aria-autocomplete="list"
            aria-activedescendant={activeIndex >= 0 ? `pal-opt-${activeIndex}` : undefined}
          />
          <span className="palette-esc"><kbd>esc</kbd></span>
        </div>

        <div className="palette-list" id="paletteList" role="listbox" aria-label="Commands">
          {filtered.length === 0 ? (
            <div className="pal-empty">no command matches “{palette.query}” — try help</div>
          ) : (
            filtered.map((c, idx) => {
              const showGroup = idx === 0 || filtered[idx - 1].group !== c.group
              return (
                <Fragment key={c.id}>
                  {showGroup && <div className="pal-group-label">{c.group}</div>}
                  <div
                    className={`pal-item ${idx === activeIndex ? 'active' : ''}`}
                    role="option"
                    id={`pal-opt-${idx}`}
                    aria-selected={idx === activeIndex}
                    onClick={() => palette.runIndex(idx)}
                    onMouseMove={() => palette.setActiveIndex(idx)}
                  >
                    <span className="ic" aria-hidden="true"><Icon name={c.icon} /></span>
                    <span className="cmd">{c.label}</span>
                    <span className="desc">{c.desc}</span>
                  </div>
                </Fragment>
              )
            })
          )}
        </div>

        <div className={`pal-out mono ${palette.output ? 'show' : ''}`} role="status" aria-live="polite">
          {palette.output}
        </div>
      </div>
    </div>
  )
}
