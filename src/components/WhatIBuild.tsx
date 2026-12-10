import type { AgentRunState } from '../hooks/useAgentRun'
import { AgentRun } from './AgentRun'

export function WhatIBuild({ agent }: { agent: AgentRunState }) {
  const { isFloating, isActive } = agent
  const sectionClass = isFloating ? `is-floating${isActive ? ' is-active' : ''}` : undefined
  return (
    <section id="work" className={sectionClass} aria-labelledby="work-h">
      <div className="wrap">
        <div className="section-head">
          <span className="idx">01 /</span>
          <h2 id="work-h">Built to be useful.</h2>
          <span className="meta label">Less theory. More working software.</span>
        </div>

        <div className="work-layout">
          <div className="build-intro">
          <p className="build-lede">
            From scattered information<br />to <span>clear next steps.</span>
          </p>
          <p className="work-description">I build internal tools that do the heavy lifting, so people can focus on the decisions that matter. Designed around real workflows. Owned end to end.</p>
          <div className="work-services">
            <div className="work-service"><span className="service-number">01</span><div><h3>Agentic research</h3><p>Grounded answers, cited sources, and decision-ready profiles.</p></div><span className="service-arrow" aria-hidden="true">↗</span></div>
            <div className="work-service"><span className="service-number">02</span><div><h3>Workflow automation</h3><p>AI vision and repeatable reporting, without the manual busywork.</p></div><span className="service-arrow" aria-hidden="true">↗</span></div>
            <div className="work-service"><span className="service-number">03</span><div><h3>Deployment &amp; evaluation</h3><p>SSO, quality checks, cost tracking, and continuous iteration.</p></div><span className="service-arrow" aria-hidden="true">↗</span></div>
          </div>
          <p className="build-note">
            Most of my work lives behind a login. This demo uses <b>synthetic data</b> to show the kind of output I build — no real people or private information.
          </p>
          </div>
          <div className="work-demo">
            <div className="demo-label"><span><span className="status-dot" /> INTERACTIVE DEMO</span><span>RESEARCH → RECOMMENDATION</span></div>
            <AgentRun agent={agent} />
          </div>
        </div>
      </div>
    </section>
  )
}
