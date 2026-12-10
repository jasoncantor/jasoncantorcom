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
        <div className="intro-kicker"><span>ENGINEERING WITH INTENTION</span><span>TUCSON, AZ <span className="location-cross">↗</span></span></div>
        <div className="intro-grid">
          <div className="intro-copy">
            <p className="eyebrow"><span className="status-dot" /> Hi, I’m Jason. I build AI that works.</p>
            <h1 id="intro-title">Complex systems.<br />Real people.<br /><em>Better outcomes.</em></h1>
            <p className="intro-description">I turn messy workflows into useful AI products.<br className="wide-break" /> From the first conversation to the system your<br className="wide-break" /> team relies on every day.</p>
            <div className="intro-actions">
              <a className="editorial-button" href="#work">Explore my work <span aria-hidden="true">↗</span></a>
              <a className="text-link" href="#contact">Let’s talk <span aria-hidden="true">↗</span></a>
            </div>
          </div>
          <div className="system-figure" aria-label="An interactive look at my process">
            <div className="figure-top"><span>THE WAY I WORK</span><span>FIG. 01</span></div>
            <div className="system-map" aria-hidden="true">
              <div className="map-orbit orbit-outer" /><div className="map-orbit orbit-inner" />
              <div className="map-axis horizontal" /><div className="map-axis vertical" />
              <div className="map-center"><svg viewBox="0 0 100 100" fill="none"><path d="M50 7v86M7 50h86M19.6 19.6l60.8 60.8M19.6 80.4l60.8-60.8" stroke="currentColor" strokeWidth="13" /><circle cx="50" cy="50" r="19" fill="var(--accent)" /></svg></div>
              <div className="map-node node-input"><span className="node-symbol">↳</span>{step.input}</div>
              <div className="map-node node-output"><span className="status-dot" />{step.output}</div>
              <span className="map-coord coord-top">INPUT → INTENTION</span><span className="map-coord coord-bottom">HUMAN IN THE LOOP</span>
              <span className="map-plus plus-one">+</span><span className="map-plus plus-two">+</span>
            </div>
            <div className="process-tabs" role="group" aria-label="Explore my process">
              {PROCESS.map((item, index) => (
                <button key={item.label} type="button" aria-pressed={active === index} aria-controls="process-detail" onClick={() => setActive(index)}>
                  <span>0{index + 1}</span>{item.label}<span className="process-tab-dot" />
                </button>
              ))}
            </div>
            <div className="process-detail" id="process-detail" aria-live="polite">
              <h2>{step.title}</h2><p>{step.detail}</p>
              <span className="sr-only">Input: {step.input}. Output: {step.output}.</span>
            </div>
          </div>
        </div>
        <div className="intro-footer">
          <div className="current-role"><span className="role-mark" aria-hidden="true">A</span><div><span className="eyebrow">CURRENTLY BUILDING AT</span><p>Arizona Athletics <span>AI Systems &amp; Deployment</span></p></div></div>
          <div className="intro-stat"><strong>250+</strong><span>staff supported</span></div>
          <a className="scroll-cue" href="#work">A little further down <span aria-hidden="true">↓</span></a>
        </div>
      </div>
    </section>
  )
}
