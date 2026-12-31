// Home, the story's first part: how news used to pass people by, as a scene that the scroll plays. The drum beats close by,
// goes away over the field, in the evening people only have questions, and the calendar tears off to the last date. CSS
// only (public/assets/scenes.css, "The story"); without it everything simply stands there, one line after the other.
import { I } from "../../../shared/dc";
import type { View } from "../../Site";
import { display, ink, ui } from "../../ui/theme";
import { Mark, Village } from "../../ui/parts";

export default function Missed({ v }: { v: View }) {
  const { wrap, h2 } = ui(v);
  const s = v.story;
  return (
    <section className="gc-missed gc-dark" style={{background: ink}}>
      <div className="gc-missed-view">
        <div className="gc-missed-photo"><Village name="nellore" phone w={1280} h={800} /></div>
        <div className="gc-missed-night" aria-hidden="true" />
        <div className="gc-missed-grid" style={wrap}>
          <div>
            <Mark text={s.marks[0]} />
            <h2 style={{...h2, color: "#fff"}}>{I(s.missed)}</h2>
            <div style={{fontFamily: display, fontWeight: "700", lineHeight: v.te ? "1.5" : "1.3"}}>{s.lines.map((x, i) => <p key={i} className={"gc-line-" + i}>{I(x)}</p>)}</div>
          </div>
          <div className="gc-missed-stage">
            <div className="gc-drum">
              <span aria-hidden="true"><i /><i /><i /></span>
              {/* The drummers of Chinalingala, larger (credited in photos.ts). */}
              {/* sizes: the drum's width in scenes.css (--d of .gc-missed-stage). */}
              <img src="/assets/drum.webp" srcSet="/assets/drum-480.webp 480w, /assets/drum.webp 640w" sizes="(max-width:819.98px) min(66vw,40vh,300px), min(400px,34vw,56vh)" alt="" width="640" height="640" loading="lazy" decoding="async" />
            </div>
            <ul className="gc-asks" style={{fontFamily: display}}>{s.asks.map((x) => <li key={x}>{I(x)}</li>)}</ul>
            <div className="gc-cal" aria-hidden="true" style={{fontFamily: display}}>
              {[15, 14, 13, 12].map((n) => <span key={n}><small>{n === 15 ? s.last : "\u00a0"}</small><b>{n}</b></span>)}
              <svg viewBox="0 0 100 100" fill="none" stroke="#c62828" strokeWidth="7" strokeLinecap="round"><path d="M18 20 82 84" pathLength="1" /><path d="M82 20 18 84" pathLength="1" /></svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
