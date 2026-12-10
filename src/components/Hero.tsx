import { useTypeOn } from '../hooks/useTypeOn'
import { useConsoleWindow } from '../hooks/useConsoleWindow'

interface Props {
  reducedMotion: boolean
  cmdkLabel: string
  onOpenPalette: () => void
}

const CONSOLE_LABEL =
  'Terminal console introducing Jason Cantor, AI Systems and Deployment at Arizona Athletics, ' +
  'based in Tucson, Arizona. Proof points: supported 250-plus staff, owns products end to end.'

export function Hero({ reducedMotion, cmdkLabel, onOpenPalette }: Props) {
  const { text, done } = useTypeOn('whoami', { startDelay: 420, reducedMotion })
  const w = useConsoleWindow(reducedMotion)

  const { windowState, isZoomed, drag, dragEnabled, isActive } = w
  const isClosed = windowState === 'closed'
  const isMin = windowState === 'min'

  // The float hook owns the single isFloating predicate (true once a gesture commits a
  // non-default position/size). Gate it against the controls states too: resetImmediate clears
  // the lift synchronously before the zoom FLIP measures, but the float's React state lags one
  // render behind the auto-reset effect — masking it here guarantees .is-floating (absolute) and
  // .is-zoomed (fixed) never co-render, so zoom always centers and the fixed overlay is never trapped.
  const isFloating = drag.isFloating && !isZoomed && !isMin && !isClosed

  // Title text carries the state for colorblind users (never color-only signal).
  // (No 'closed' branch: when closed, the bar is replaced by the closed strip.)
  const titleText = isMin
    ? 'jason@web — minimized'
    : 'jason@web — ~/portfolio — zsh'

  // Pointer-only convenience: clicking the bar background restores while minimized.
  // Keyboard restore lives on the yellow dot and the "restore" pill button, so the
  // bar is NOT a role=button — that avoids nesting interactive elements (the dots).
  const barRestoreProps = isMin ? { onClick: w.restore } : {}

  return (
    <section
      className={`hero${isFloating ? ' is-floating' : ''}${isFloating && isActive ? ' is-active' : ''}`}
      id="hero"
      aria-label="Introduction"
    >
      <div className="wrap">
        <div className="console-slot" ref={w.slotRef}>
          <div
            ref={w.consoleRef}
            className={`console${isZoomed ? ' is-zoomed' : ''}${isClosed ? ' is-closed' : ''}${
              isMin ? ' is-min' : ''
            }${isFloating ? ' is-floating' : ''}${dragEnabled ? ' can-drag' : ''}`}
            role={isZoomed ? 'dialog' : 'group'}
            aria-modal={isZoomed ? true : undefined}
            aria-label={isZoomed ? 'Console — zoomed' : CONSOLE_LABEL}
          >
            {isClosed ? (
              <div
                className="console-bar console-closed"
                role="status"
                aria-label="Console window closed. Reopen button available."
                onClick={w.reopen}
              >
                <span className="console-closed-line mono">
                  <span className="live-dot" aria-hidden="true" /> window closed —
                  jason@web · ~/portfolio
                </span>
                <button
                  ref={w.dotRefs.reopen}
                  type="button"
                  className="console-reopen"
                  aria-label="Reopen window"
                  onClick={(e) => {
                    e.stopPropagation()
                    w.reopen()
                  }}
                >
                  reopen ⏎
                </button>
              </div>
            ) : (
              <div
                ref={w.barRef}
                className={`console-bar${isMin ? ' is-restore' : ''}`}
                {...drag.barPointerProps}
                {...barRestoreProps}
              >
                <div className="dots" role="group" aria-label="Window controls">
                  <button
                    ref={w.dotRefs.r}
                    type="button"
                    className="dot r"
                    aria-label="Close window"
                    aria-pressed={isClosed}
                    onClick={(e) => {
                      e.stopPropagation()
                      w.close()
                    }}
                  />
                  <button
                    ref={w.dotRefs.y}
                    type="button"
                    className="dot y"
                    aria-label={isMin ? 'Restore window' : 'Minimize window'}
                    aria-pressed={isMin}
                    onClick={(e) => {
                      e.stopPropagation()
                      if (isMin) w.restore()
                      else w.minimize()
                    }}
                  />
                  <button
                    ref={w.dotRefs.g}
                    type="button"
                    className="dot g"
                    aria-label={isZoomed ? 'Restore window size' : 'Zoom window'}
                    aria-pressed={isZoomed}
                    onClick={(e) => {
                      e.stopPropagation()
                      w.zoom()
                    }}
                  />
                </div>
                <span className="console-title mono">{titleText}</span>
                {isMin && (
                  <button
                    type="button"
                    className="console-restore-pill"
                    aria-label="Restore window"
                    onClick={(e) => {
                      e.stopPropagation()
                      w.restore()
                    }}
                  >
                    restore ▸
                  </button>
                )}
                {isZoomed && (
                  <button
                    type="button"
                    className="console-esc"
                    onClick={(e) => {
                      e.stopPropagation()
                      w.zoom()
                    }}
                    aria-label="Restore window size"
                  >
                    <kbd>esc</kbd> to restore
                  </button>
                )}
              </div>
            )}

            <div className="console-body-wrap">
              <div className="console-body" {...(isMin ? { inert: true } : {})}>
                <div className="prompt-line">
                  <span className="sigil">{'>'}</span>
                  <span className="typed" aria-hidden="true">{text}</span>
                </div>

                <div className={`hero-out ${done ? 'show' : ''}`}>
                  <h1 className="hero-name">JASON CANTOR</h1>
                  <p className="hero-role">AI Systems &amp; Deployment — Arizona Athletics.</p>
                  <p className="hero-loc">Tucson, AZ</p>
                  <div className="chips">
                    <span className="chip"><b>250+</b> staff supported</span>
                    <span className="chip">owns products <b>end-to-end</b></span>
                  </div>
                  <p
                    style={{
                      fontFamily: 'var(--sans)',
                      fontSize: '14px',
                      color: 'var(--ink-muted)',
                      maxWidth: '58ch',
                      margin: '18px 0 0',
                    }}
                  >
                    I build AI systems people actually trust — from stakeholder discovery to
                    deployment, evaluation, and cost monitoring.
                  </p>
                  <button
                    type="button"
                    className="caret-line"
                    onClick={() => onOpenPalette()}
                    aria-label="Open the command palette"
                    tabIndex={isMin ? -1 : undefined}
                  >
                    <span className="sigil">{'>'}</span>
                    <span className="caret" aria-hidden="true" />
                    <span className="hint-inline">
                      type <strong style={{ color: 'var(--ink)' }}>help</strong> or press{' '}
                      <kbd>{cmdkLabel}</kbd>
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Pointer-only resize grips (fine pointer + open + not zoomed). Decorative:
                aria-hidden + tabIndex -1 + data-no-drag so they can't trap focus, enter the
                tab order, arm a bar-drag, or block the top-left dots / caret-line controls. */}
            {dragEnabled && (
              <>
                <span
                  className="win-grip e"
                  aria-hidden="true"
                  data-no-drag
                  tabIndex={-1}
                  {...drag.gripProps('e')}
                />
                <span
                  className="win-grip s"
                  aria-hidden="true"
                  data-no-drag
                  tabIndex={-1}
                  {...drag.gripProps('s')}
                />
                <span
                  className="win-grip se"
                  aria-hidden="true"
                  data-no-drag
                  tabIndex={-1}
                  {...drag.gripProps('se')}
                />
              </>
            )}
          </div>

          {/* In-flow spacer that holds the slot while the console is lifted to fixed. */}
          <div ref={w.ghostRef} className="console-ghost" aria-hidden="true" />
        </div>

        {isZoomed && (
          <div
            className="console-scrim"
            role="presentation"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) w.zoom()
            }}
          />
        )}

        <div className="now" aria-label="Now" style={{ gridTemplateColumns: '1fr' }}>
          <div className="now-card">
            <div className="row1">
              <span className="label" style={{ letterSpacing: '.1em' }}>// now · role</span>
              <span className="live-dot" aria-hidden="true" style={{ marginLeft: 'auto' }} />
              <span className="live-tag" style={{ marginLeft: '6px' }}>live</span>
            </div>
            <h3>Arizona Athletics — AI Systems &amp; Deployment</h3>
            <p>Sep 2022 – Present · 250+ staff supported · builds &amp; deploys internal AI systems</p>
          </div>
        </div>
      </div>
    </section>
  )
}
