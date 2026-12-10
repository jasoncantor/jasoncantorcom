import { CAPABILITIES } from './data/capabilities'
import { EMAIL, SOCIAL_LINKS } from './data/contact'

const WORK = [
  {
    number: '01',
    title: 'Research with something behind it.',
    description:
      'AI agents that turn messy information into structured profiles, cited sources, and clear next steps. Built to help people make decisions, not give them more tabs to open.',
    detail: 'Grounded research · LLM agents · Evaluation',
  },
  {
    number: '02',
    title: 'Less busywork. More useful work.',
    description:
      'AI-vision and automation workflows that turn raw inputs into repeatable reporting. Internal tools designed around the people who actually use them.',
    detail: 'AI vision · Workflow automation · Reporting',
  },
  {
    number: '03',
    title: 'Built to work beyond the demo.',
    description:
      'Systems deployed behind SSO, with evaluation checks and per-run cost tracking. I stay with the work through documentation, training, monitoring, and iteration.',
    detail: 'Deployment · Cost monitoring · Adoption',
  },
]

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d={diagonal ? 'M6 18 18 6M6 6h12v12' : 'M5 12h14m-6-6 6 6-6 6'}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function App() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="site-note">The personal website of Jason Cantor</div>

      <div className="opening" id="top">
        <header className="site-header">
          <a className="wordmark" href="#top" aria-label="Jason Cantor home">
            <span className="monogram" aria-hidden="true">JC</span>
            Jason Cantor
          </a>
          <nav aria-label="Main navigation" className="main-nav">
            <a href="#work">Work</a>
            <a href="#about">About</a>
            <a className="nav-contact" href="#contact">Get in touch <Arrow diagonal /></a>
          </nav>
        </header>

        <main id="main" tabIndex={-1}>
          <section className="hero" aria-labelledby="intro-heading">
            <div className="hero-heading">
              <h1 id="intro-heading">Hello, I’m Jason.</h1>
              <p>I build AI systems people can actually use.</p>
            </div>

            <figure className="hero-image">
              <img
                src="/tucson-desert.jpg"
                alt="Saguaro cacti and rocky mountains under a clear blue sky in Tucson, Arizona"
                width="1600"
                height="1067"
                fetchPriority="high"
              />
              <a className="hero-work-link" href="#work">
                <span>
                  <span className="hero-work-label">What I do</span>
                  <span className="hero-work-title">AI systems &amp; deployment</span>
                </span>
                <span className="circle-arrow"><Arrow /></span>
              </a>
              <figcaption>
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M15.5 8c0 4-5.5 9-5.5 9S4.5 12 4.5 8a5.5 5.5 0 1 1 11 0Z" stroke="currentColor" strokeWidth="1.4" />
                  <circle cx="10" cy="8" r="1.8" stroke="currentColor" strokeWidth="1.4" />
                </svg>
                Based in Tucson, Arizona
              </figcaption>
            </figure>
            <p className="hero-current">Currently building at <strong>Arizona Athletics</strong></p>
          </section>

          <section className="work-section content-width" id="work" aria-labelledby="work-heading">
            <div className="section-intro">
              <p className="eyebrow">What I build</p>
              <h2 id="work-heading">Complicated problems.<br />Straightforward tools.</h2>
              <p>
                From the first conversation to the day-to-day operation,
                I own the whole process. Here’s what that looks like.
              </p>
            </div>

            <div className="work-list">
              {WORK.map((item) => (
                <article className="work-row" key={item.number}>
                  <span className="work-number" aria-hidden="true">{item.number}</span>
                  <h3>{item.title}</h3>
                  <div className="work-description">
                    <p>{item.description}</p>
                    <p className="work-detail">{item.detail}</p>
                  </div>
                </article>
              ))}
            </div>
            <p className="work-note">
              Most of this work is internal to Arizona Athletics and isn’t publicly shareable.
              {' '}For public code, <a href={SOCIAL_LINKS[0].href}>find me on GitHub <Arrow diagonal /></a>.
            </p>
          </section>

          <section className="about-section" id="about" aria-labelledby="about-heading">
            <div className="content-width about-grid">
              <div className="about-intro">
                <p className="eyebrow">A little background</p>
                <h2 id="about-heading">Technology is only{' '}<br />half the job.</h2>
                <p>
                  The other half is understanding what people need,
                  helping them use what you build, and being there when something breaks.
                </p>
                <a className="text-link" href={SOCIAL_LINKS[1].href}>More on LinkedIn <Arrow diagonal /></a>
              </div>

              <div className="experience-list">
                <article className="experience">
                  <p className="experience-date">September 2022 — Present</p>
                  <h3>Arizona Athletics</h3>
                  <p className="experience-role">AI Systems &amp; Deployment</p>
                  <p>
                    Building and deploying internal AI systems while supporting
                    more than 250 staff. Discovery, development, rollout, and everything after.
                  </p>
                </article>
                <article className="experience">
                  <p className="experience-date">2021 — 2023 · Arapahoe, NC</p>
                  <h3>Camp Sea Gull &amp; Camp Seafarer</h3>
                  <p className="experience-role">Archery Program Director &amp; Instructor</p>
                  <p>
                    Directed archery operations for 1,000+ campers and staff,
                    trained counselors, and ran safety and escalation protocols.
                    Different setting. Same responsibility to the people using the system.
                  </p>
                </article>
              </div>
            </div>
          </section>

          <section className="capabilities-section content-width" id="capabilities" aria-labelledby="capabilities-heading">
            <div className="capabilities-heading">
              <p className="eyebrow">The toolkit</p>
              <h2 id="capabilities-heading">What I work with.</h2>
            </div>
            <div className="capabilities-grid">
              {CAPABILITIES.map((group) => (
                <div className="capability" key={group.index}>
                  <h3>{group.title}</h3>
                  <p>{group.items.join(', ')}.</p>
                </div>
              ))}
            </div>
          </section>

          <section className="contact-section" id="contact" aria-labelledby="contact-heading">
            <div className="content-width">
              <p className="eyebrow">Let’s talk</p>
              <h2 id="contact-heading">Have something in mind?</h2>
              <p>I’m available for opportunities. Start with a hello.</p>
              <a className="email-link" href={`mailto:${EMAIL}`}>{EMAIL}<Arrow diagonal /></a>
              <nav aria-label="Social profiles" className="social-links">
                {SOCIAL_LINKS.map((link) => (
                  <a key={link.href} href={link.href}>{link.label}<Arrow diagonal /></a>
                ))}
              </nav>
            </div>
          </section>
        </main>
      </div>

      <footer className="site-footer content-width">
        <div className="footer-top">
          <a className="wordmark" href="#top">Jason Cantor</a>
          <a className="back-to-top" href="#top">Back to top <span aria-hidden="true">↑</span></a>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Jason Cantor · Tucson, Arizona</p>
          <p className="photo-credit">
            Photo: <a href="https://www.pexels.com/photo/majestic-mountains-and-saguaros-in-tucson-desert-37019457/">Lindsey Willard / Pexels</a>
          </p>
        </div>
      </footer>
    </>
  )
}

export default App
