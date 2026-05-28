import { CAPABILITIES } from '../data/capabilities'

export function Capabilities() {
  return (
    <section id="capabilities" aria-labelledby="cap-h">
      <div className="wrap">
        <div className="section-head">
          <span className="idx">§ 02</span>
          <h2 id="cap-h">Capabilities</h2>
          <span className="meta label">manifest</span>
        </div>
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
