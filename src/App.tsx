import { EMAIL, SOCIAL_LINKS } from './data/contact'

const WORK = [
  {
    number: '01',
    title: 'AI & agents',
    description:
      'Research tools that turn messy information into cited sources, structured answers, and clear next steps.',
  },
  {
    number: '02',
    title: 'Automation',
    description:
      'AI-vision and workflow systems that replace repetitive tasks with reliable reporting.',
  },
  {
    number: '03',
    title: 'Deployment',
    description:
      'From discovery to rollout: SSO, evaluation, cost tracking, documentation, and training.',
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
                  <span className="hero-work-title">AI systems &amp; software</span>
                </span>
                <span className="circle-arrow"><Arrow /></span>
              </a>
              <figcaption>
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M15.5 8c0 4-5.5 9-5.5 9S4.5 12 4.5 8a5.5 5.5 0 1 1 11 0Z" stroke="currentColor" strokeWidth="1.4" />
                  <circle cx="10" cy="8" r="1.8" stroke="currentColor" strokeWidth="1.4" />
                </svg>
                Tucson, Arizona
              </figcaption>
            </figure>
          </section>

          <section className="work-section content-width" id="work" aria-labelledby="work-heading">
            <div className="section-intro">
              <p className="eyebrow">What I build</p>
              <h2 id="work-heading">AI, built to be useful.</h2>
            </div>

            <div className="work-list">
              {WORK.map((item) => (
                <article className="work-row" key={item.number}>
                  <span className="work-number" aria-hidden="true">{item.number}</span>
                  <h3>{item.title}</h3>
                  <div className="work-description">
                    <p>{item.description}</p>
                  </div>
                </article>
              ))}
            </div>
            <p className="work-note">
              Much of my work is internal. <a href={SOCIAL_LINKS[0].href}>Public projects on GitHub <Arrow diagonal /></a>.
            </p>
          </section>

          <section className="about-section" id="about" aria-labelledby="about-heading">
            <div className="content-width about-grid">
              <div className="about-intro">
                <p className="eyebrow">About</p>
                <h2 id="about-heading">A bit about me.</h2>
              </div>

              <div className="about-copy">
                <p>
                  I’ve built internal AI tools at Arizona Athletics, supporting 250+ staff.
                  Before that, I directed archery programs for 1,000+ campers and staff
                  at Camp Sea Gull &amp; Camp Seafarer.
                </p>
                <a className="text-link" href={SOCIAL_LINKS[1].href}>More on LinkedIn <Arrow diagonal /></a>
              </div>
            </div>
          </section>

          <section className="contact-section" id="contact" aria-labelledby="contact-heading">
            <div className="content-width">
              <h2 id="contact-heading">Say hello.</h2>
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
          <p>© {new Date().getFullYear()} Jason Cantor</p>
          <p className="photo-credit">
            Photo: <a href="https://www.pexels.com/photo/majestic-mountains-and-saguaros-in-tucson-desert-37019457/">Lindsey Willard / Pexels</a>
          </p>
        </div>
      </footer>
    </>
  )
}

export default App
