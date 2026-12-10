import { useState } from 'react'

const PROCESS = [
  { label: 'Discover', title: 'Start with the right problem.', detail: 'Listen to the people doing the work. Find the friction, understand the context, and define what better looks like.', input: 'Real-world context', output: 'A problem worth solving' },
  { label: 'Build', title: 'Make the complex feel simple.', detail: 'Connect the data, design the workflow, and build grounded AI tools with clear answers and useful next steps.', input: 'Data + human insight', output: 'A working, useful system' },
  { label: 'Deploy', title: 'The launch is just the start.', detail: 'Ship securely, train the team, and keep a close eye on quality and cost. Learn from real use. Make it better.', input: 'Tested + evaluated', output: 'Tools people can trust' },
]

export function Hero() {
  const [active, setActive] = useState(1)
  const step = PROCESS[active]

  return (
    <section className="intro" id="hero" aria-labelledby="intro-title">
      <div className="wrap">
        <div className="intro-kicker"><span>JASON CANTOR / AI SYSTEMS &amp; DEPLOYMENT</span><span>TUCSON, AZ <span className="location-cross">↗</span></span></div>
        <div className="intro-grid">
          <div className="intro-copy">
            <p className="eyebrow">Less busywork. More possibility.</p>
            <h1 id="intro-title">AI systems.<br />Built for<br /><span>real work.</span></h1>
            <p className="intro-description">I’m Jason. I turn messy workflows into useful AI products — from the first conversation to the system your team relies on every day.</p>
            <div className="intro-actions">
              <a className="primary-button" href="#work">Explore my work <span aria-hidden="true">↗</span></a>
              <a className="text-link" href="#contact">Let’s talk <span aria-hidden="true">↗</span></a>
            </div>
          </div>
          <div className="system-figure" aria-label="An interactive look at my process">
            <div className="figure-top"><span>FROM FRICTION TO FUNCTION</span><span aria-hidden="true">↗</span></div>
            <p className="figure-heading">Good ideas.<br />Working tools.</p>
            <div className="process-tabs" role="group" aria-label="Explore my process">
              {PROCESS.map((item, index) => (
                <button key={item.label} type="button" aria-pressed={active === index} aria-controls="process-detail" onClick={() => setActive(index)}>
                  <span className="process-number">0{index + 1}</span>
                  <span className="process-label">{item.label}<span>{item.input}</span></span>
                  <svg className="process-symbol" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                    {index === 0 ? <><circle cx="14" cy="14" r="8" /><path d="m20 20 7 7M14 10v8M10 14h8" /></> : index === 1 ? <><path d="m16 3 12 7-12 7L4 10 16 3ZM4 17l12 7 12-7M4 24l12 7 12-7" /></> : <><path d="M7 25 25 7M7 7h18v18" /></>}
                  </svg>
                </button>
              ))}
            </div>
            <div className="process-detail" id="process-detail" aria-live="polite">
              <h2>{step.title}</h2><p>{step.detail}</p>
              <div className="process-result"><span className="sr-only">Input: {step.input}. </span><span>OUTPUT</span><span>{step.output}</span><span aria-hidden="true">↗</span></div>
            </div>
          </div>
        </div>
        <div className="intro-footer">
          <div className="current-role"><span className="role-mark" aria-hidden="true">AZ</span><div><span className="eyebrow">CURRENTLY BUILDING AT</span><p>Arizona Athletics <span>AI Systems &amp; Deployment</span></p></div></div>
          <div className="intro-stat"><strong>250+</strong><span>staff supported</span></div>
          <a className="scroll-cue" href="#work">A little further down <span aria-hidden="true">↓</span></a>
        </div>
      </div>
    </section>
  )
}
