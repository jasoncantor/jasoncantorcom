import type { AgentRunState } from '../hooks/useAgentRun'
import { AgentRun } from './AgentRun'

export function WhatIBuild({ agent }: { agent: AgentRunState }) {
  const { isFloating, isActive } = agent
  const sectionClass = isFloating ? `is-floating${isActive ? ' is-active' : ''}` : undefined
  return (
    <section id="work" className={sectionClass} aria-labelledby="work-h">
      <div className="wrap">
        <div className="section-head">
          <span className="idx">§ 01</span>
          <h2 id="work-h">What I build</h2>
          <span className="meta label">end-to-end</span>
        </div>

        <div className="build-intro">
          <p className="build-lede">
            Agentic research &amp; workflow systems that turn messy operational data into{' '}
            <b>decision-ready output</b> — owned end to end:{' '}
            <b>discovery → deployment → evaluation → monitoring → iteration</b>.
          </p>
          <ul className="build-points">
            <li>
              LLM agents that research, ground answers in <b>cited sources</b>, and return
              structured profiles, grades, and recommended next steps.
            </li>
            <li>
              Built to switch live between the <b>Claude Agent SDK</b> and <b>OpenAI</b>, behind
              SSO, with <b>per-run cost tracking</b> and evaluation checks.
            </li>
            <li>
              <b>AI-vision &amp; automation workflows</b> that turn raw inputs into repeatable
              reporting stakeholders rely on.
            </li>
          </ul>
          <p className="build-note">
            <span className="sigil-note">//</span> Most of this is internal tooling I built at
            work, so it isn't publicly shareable. The run below is a <b>synthetic, illustrative</b>{' '}
            example of the kind of output I ship — not real data.
          </p>
        </div>

        <AgentRun agent={agent} />
      </div>
    </section>
  )
}
