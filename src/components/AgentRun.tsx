import type { AgentRunState } from '../hooks/useAgentRun'

export function AgentRun({ agent }: { agent: AgentRunState }) {
  const { profile, drag, dragEnabled, isActive, userClosed, userCollapsed } = agent
  // Gate the lift class against the CSS-owned states (window-shade / closed strip): the float's
  // React state lags one render behind the auto-reset effect, so masking here guarantees
  // .is-floating (absolute) never co-renders with .is-min / .is-closed.
  const isFloating = agent.isFloating && !userClosed && !userCollapsed

  return (
    // Stable slot wrapper: ALWAYS in flow, never remounted across closed/min, so the
    // IntersectionObserver target and the float refs stay alive (StrictMode-safe, autoplay intact).
    <div className="run-slot" ref={agent.slotRef}>
      <div
        ref={agent.floatRef}
        className={`agent-run${userCollapsed ? ' is-min' : ''}${userClosed ? ' is-closed' : ''}${
          isFloating ? ' is-floating' : ''
        }${isFloating && isActive ? ' is-active' : ''}${dragEnabled ? ' can-drag' : ''}`}
        id="agentRun"
      >
        {userClosed ? (
          <div
            className="run-closed"
            role="status"
            aria-label="Agent run panel closed. Reopen button available."
            onClick={agent.reopen}
          >
            <span className="run-closed-line">▸ reopen agent run</span>
            <button
              ref={agent.reopenBtnRef}
              type="button"
              className="console-reopen"
              aria-label="Reopen panel"
              onClick={(e) => {
                e.stopPropagation()
                agent.reopen()
              }}
            >
              reopen ⏎
            </button>
          </div>
        ) : (
          <>
            <div className="mini-out" aria-label="Illustrative agent run with synthetic data">
              <div className="mini-out-head" ref={agent.barRef} {...drag.barPointerProps}>
                <div className="dots" role="group" aria-label="Run controls">
                  <button
                    ref={agent.closeDotRef}
                    type="button"
                    className="dot r"
                    aria-label="Close panel"
                    onClick={(e) => {
                      e.stopPropagation()
                      agent.close()
                    }}
                  />
                  <button
                    type="button"
                    className="dot y"
                    aria-label={userCollapsed ? 'Restore run' : 'Minimize run'}
                    aria-pressed={userCollapsed}
                    onClick={(e) => {
                      e.stopPropagation()
                      agent.toggleCollapse()
                    }}
                  />
                </div>
                <span>agent · live run</span>
                <span className="providers" aria-hidden="true">
                  <span className={`prov ${agent.activeProviders.includes('claude') ? 'active' : ''}`}>
                    Claude Agent SDK
                  </span>
                  <span className={`prov ${agent.activeProviders.includes('openai') ? 'active' : ''}`}>
                    OpenAI
                  </span>
                </span>
                <span className="illustrative" style={{ marginLeft: 'auto' }}>
                  synthetic / illustrative — not real data
                </span>
              </div>

              <div className="run-console">
                <div className="prompt-line">
                  <span className="sigil">{'>'}</span>
                  <span className="typed">{agent.prompt}</span>
                  <span className="caret" aria-hidden="true" />
                </div>
                <div className={`run-thinking ${agent.thinkingVisible ? '' : 'is-hidden'}`} aria-hidden="true">
                  {agent.steps.map((s, i) => (
                    <div key={i} className={`run-step ${s.done ? 'done' : ''}`}>
                      ~ {s.verb}
                      {!s.done && <span className="ell">…</span>}
                      <span className="rs-prov">{s.provider === 'claude' ? 'Claude Agent SDK' : 'OpenAI'}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div
                className={`run-out ${agent.outputVisible ? '' : 'is-hidden'}`}
              >
                <div className="mini-grid">
                  <div className="mini-cell">
                    <div className="k">Fit grade</div>
                    <div className="grade">
                      {profile.grade}
                      <span className="sub">{profile.note}</span>
                    </div>
                  </div>
                  <div className="mini-cell">
                    <div className="k">Capacity band</div>
                    <div className="grade" style={{ fontSize: '18px' }}>
                      {profile.band}
                      <span className="sub">est.</span>
                    </div>
                    <div className="band-bar" aria-hidden="true">
                      {Array.from({ length: 6 }, (_, i) => (
                        <span key={i} className={i < profile.tier ? (i === profile.tier - 1 ? 'on hot' : 'on') : ''} />
                      ))}
                    </div>
                  </div>
                  <div
                    className="mini-cell"
                    style={{ gridColumn: '1 / -1', borderRight: 'none', borderTop: '1px solid var(--line)' }}
                  >
                    <div className="k">Suggested next steps</div>
                    <ul className="next-steps">
                      {profile.steps.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="eval-checks" aria-label="Illustrative evaluation checks">
                  {profile.evals.map((e, i) => (
                    <div key={i} className="eval-row">
                      <span className={`eval-dot ${agent.evalStatuses[i]}`} aria-hidden="true" /> {e.label}{' '}
                      <span className="v">{e.status === 'watch' ? 'watch' : 'pass'}</span>
                    </div>
                  ))}
                  <div className="eval-row cost-row">
                    <span className="eval-dot dim" aria-hidden="true" /> Cost / run · {profile.sources} sources{' '}
                    <span className="v cost-v">${agent.cost.toFixed(4)}</span>
                  </div>
                </div>
              </div>

              {/* Pointer-only resize grips, anchored to .mini-out (position:relative) so the s/se
                  grips hug the card and never sit over the replay button in .run-controls.
                  Decorative: aria-hidden + tabIndex -1 + data-no-drag (no focus trap, no tab order,
                  can't arm a bar-drag). Rendered only while enabled (none on touch/narrow). */}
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

            <div className="run-controls">
              <button type="button" className="btn run-replay" onClick={agent.replay}>
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M3 12a9 9 0 109-9 9 9 0 00-7.6 4.2M3 3v4.2h4.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                replay run
              </button>
              <span className="run-caption">prompt → research (Claude + OpenAI) → grounded profile → eval → cost</span>
            </div>
          </>
        )}
      </div>

      {/* In-flow spacer that freezes the slot footprint while the panel is lifted out of flow. */}
      <div ref={agent.ghostRef} className="run-ghost" aria-hidden="true" />
    </div>
  )
}
