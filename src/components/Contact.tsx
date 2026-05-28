import { useCopyEmail } from '../hooks/useCopyEmail'

export function Contact({ email }: { email: string }) {
  const { message, copy } = useCopyEmail(email)

  return (
    <section id="contact" aria-labelledby="contact-h">
      <div className="wrap">
        <div className="contact-shell">
          <span className="avail">
            <span className="live-dot" aria-hidden="true" /> Available for opportunities
          </span>
          <h2 id="contact-h">Let’s build something honest.</h2>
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
        </div>
      </div>
    </section>
  )
}
