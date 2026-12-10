import { CAPABILITIES } from '../data/capabilities'

export function Capabilities() {
  return (
    <section id="capabilities" aria-labelledby="cap-h">
      <div className="wrap">
        <div className="section-head">
          <span className="idx">02 /</span>
          <h2 id="cap-h">The right tools. Not just more tools.</h2>
          <span className="meta label">My working toolkit</span>
        </div>
        <p className="toolkit-intro">A practical stack for taking an idea all the way to production. Always in service of the problem, never the other way around.</p>
        <div className="cap-grid">
          {CAPABILITIES.map((group) => (
            <div className="cap-card" key={group.index}>
              <div className="cap-title">
                <span className="n">{group.index}</span>
                <h3>{group.title}</h3>
              </div>
              <div className="manifest">
                {group.items.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
