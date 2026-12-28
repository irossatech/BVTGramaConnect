// For officials page. The photo lies back and stands up as the page scrolls; then a cube stays fixed on the left and
// turns one side for each job as its text comes by (CSS in public/assets/scenes.css). Phones, and browsers without scroll
// animations, get the four jobs as a list.
import { I, list } from "../../shared/dc";
import type { View } from "../Site";
import { CAT, blue, green, ink, panel, sec, split, ui } from "../ui/theme";
import { Icon, IconDot, Village } from "../ui/parts";

/** Posting, reviewing, helping citizens, getting a login: an icon each, in the order of `offCards`. */
const LOOK = [
  { icon: "edit_square", color: CAT.schemes.color },
  { icon: "verified", color: CAT.announce.color },
  { icon: "support_agent", color: CAT.location.color },
  { icon: "key", color: CAT.news.color },
] as const;

export default function Officials({ v }: { v: View }) {
  const { fs, wrap, h1, h2, h3, lead, body, pill } = ui(v);
  const jobs = list(v.offCards);
  return (
    <>
    <section style={{padding: sec + " 0"}}>
      <div style={{...wrap, display: "flex", flexDirection: "column", gap: "clamp(24px,3vw,40px)"}}>
        <div style={{...split, alignItems: "end", animation: "mk-fade .25s ease-out"}}>
          <h1 style={h1}>{I(v.t?.offTitle)}</h1>
          <p style={lead}>{I(v.t?.offSub)}</p>
        </div>
        <div className="gc-tilt gc-dark">
          <Village name="kunavaram" phone w={1440} h={720} first alt={v.t?.villageImgAlt} />
          <nav aria-label={v.t?.offTitle}>
            {jobs.map((c, i) => <a key={i} href={"#job-" + (i + 1)} style={{fontSize: fs.base}}><Icon name={LOOK[i].icon} size="24px" />{I(c.title)}</a>)}
          </nav>
        </div>
      </div>
    </section>
    <section className="gc-jobs-band">
      <div className="gc-jobs" style={wrap}>
        <div className="gc-cube-view" aria-hidden="true">
          <div className="gc-cube">
            {LOOK.map((x, i) => <span key={i} style={{"--i": i, background: x.color}}><Icon name={x.icon} size="52%" /></span>)}
            <span className="gc-cube-top" />
          </div>
        </div>
        <div className="gc-job-list">
          {jobs.map((c, i) => (
            <div key={i} id={"job-" + (i + 1)} className="gc-job">
              <div style={{display: "flex", alignItems: "center", gap: "14px"}}>
                <span className="gc-job-icon" style={{display: "flex"}}><IconDot name={LOOK[i].icon} color={LOOK[i].color} size="52px" /></span>
                <h2 style={h2}>{I(c.title)}</h2>
              </div>
              <ul style={{listStyle: "none", margin: "0", padding: "0", display: "flex", flexDirection: "column", gap: "14px"}}>
                {list(c.items).map((x, k) => (
                  <li key={k} style={{...body, display: "flex", gap: "12px"}}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={green} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{flexShrink: "0", marginTop: "4px"}}><path className="m-tick" pathLength={1} d="M4 12l5 5L20 6" /></svg>
                    <span>{I(x.text)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
    <section style={{padding: sec + " 0"}}>
      <div style={wrap}>
        <div className="m-fill gc-dark" style={{...panel, position: "relative", overflow: "hidden", background: ink}}>
          <span className="m-pool" aria-hidden="true" style={{position: "absolute", inset: "0", background: blue}} />
          <div style={{position: "relative", flex: "1 1 380px", display: "flex", flexDirection: "column", gap: "8px"}}>
            <h2 style={{...h3, fontSize: h2.fontSize, color: "#fff"}}>{I(v.t?.offLoginTitle)}</h2>
            <p style={{...lead, color: "#fff"}}>{I(v.t?.offLoginBody)}</p>
          </div>
          <a className="gc-pill" href={v.contactHref} onClick={v.contactLink} style={{...pill, position: "relative", border: "1.5px solid #fff", background: "#fff", color: blue}}>{I(v.t?.contactUs)}</a>
        </div>
      </div>
    </section>
    </>
  );
}
