import { useCopyEmail } from '../hooks/useCopyEmail'

type SocialLink = {
  label: string
  icon: 'github' | 'linkedin'
  href: string
  text: string
}

function SocialIcon({ name }: { name: SocialLink['icon'] }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {name === 'github' ? (
        <path d="M12 .8C5.8.8.8 5.8.8 12c0 5 3.2 9.2 7.7 10.7.6.1.8-.2.8-.5v-2c-3.1.7-3.8-1.3-3.8-1.3-.5-1.3-1.2-1.6-1.2-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.1 1.7 1.1 1 1.7 2.6 1.2 3.2.9.1-.7.4-1.2.7-1.5-2.5-.3-5.1-1.2-5.1-5.5 0-1.2.4-2.2 1.1-3-.1-.3-.5-1.4.1-2.9 0 0 .9-.3 3 1.1.9-.2 1.8-.4 2.8-.4s1.9.1 2.8.4c2.1-1.4 3-1.1 3-1.1.6 1.5.2 2.6.1 2.9.7.8 1.1 1.8 1.1 3 0 4.3-2.6 5.2-5.1 5.5.4.3.7 1 .7 2v3c0 .3.2.6.8.5 4.5-1.5 7.7-5.7 7.7-10.7C23.2 5.8 18.2.8 12 .8Z" />
      ) : (
        <path d="M20.5 20.5h-3.6V15c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.6H9.4V9h3.4v1.6h.1c.5-.9 1.6-1.9 3.4-1.9 3.6 0 4.3 2.4 4.3 5.5v6.3ZM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2Zm1.8 13.1H3.6V9h3.6v11.5ZM22.3 0H1.8C.8 0 0 .8 0 1.7v20.5C0 23.2.8 24 1.8 24h20.5c1 0 1.7-.8 1.7-1.8V1.7C24 .8 23.2 0 22.3 0Z" />
      )}
    </svg>
  )
}

export function Contact({
  email,
  socialLinks,
}: {
  email: string
  socialLinks: readonly SocialLink[]
}) {
  const { message, copy } = useCopyEmail(email)

  return (
    <section id="contact" aria-labelledby="contact-h">
      <div className="wrap">
        <div className="contact-shell">
          <span className="avail">
            <span className="live-dot" aria-hidden="true" /> Available for opportunities
          </span>
          <h2 id="contact-h">Let's build something.</h2>
          <p>
            I own custom AI products end-to-end: discovery → deployment → documentation → training
            → monitoring → iteration.
          </p>
          <div className="contact-actions">
            <a className="btn primary" href={`mailto:${email}`}>
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.7" />
                <path d="M4 7l8 6 8-6" stroke="currentColor" strokeWidth="1.7" />
              </svg>
              {email}
            </a>
            <button className="btn" type="button" onClick={copy}>
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="9" y="9" width="11" height="11" rx="2" stroke="currentColor" strokeWidth="1.7" />
                <path d="M5 15V5a2 2 0 012-2h10" stroke="currentColor" strokeWidth="1.7" />
              </svg>
              copy email
            </button>
          </div>
          <div className={`copy-flash mono ${message ? 'show' : ''}`} role="status" aria-live="polite">
            {message}
          </div>
          <nav className="contact-links" aria-label="Social profiles">
            {socialLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${link.label} profile`}
              >
                <SocialIcon name={link.icon} />
                {link.text}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </section>
  )
}
