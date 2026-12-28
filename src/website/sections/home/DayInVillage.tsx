// Home: a day in the village. On wide screens a photo stays in view on the left: as the day runs down the right, it goes
// from village to village, from sunrise to night, and the phone in front of it shows the app's screen for that moment
// (motion.ts). Without the scripts, and on phones, it reads as a plain schedule; phones get two of the photos in it.
import { I, list } from "../../../shared/dc";
import type { View } from "../../Site";
import { PHOTOS } from "../../photos";
import { blue, display, ink, line, radius, rsp, sec, split, ui } from "../../ui/theme";
import { Mark, Icon, Phone, Village } from "../../ui/parts";

/** The app's screen for each moment, in the order of the locale files' `day.moments`. */
const SCREENS = ["home", "request", "videos", "news", "saved", "contacts"];
/** And the village behind it. */
const PLACES = ["eluru-dusk", "chagallu", "chinamallam", "ayodhyalanka", "araku-evening", "huts"] as const;

export default function DayInVillage({ v }: { v: View }) {
  const { fs, wrap, h2, body } = ui(v);
  const items = list(v.day.items);
  return (
    <section aria-labelledby="app-title-d" style={{background: "#fff", padding: sec + " 0"}}>
      <div style={{...wrap, display: "flex", flexDirection: "column", gap: "clamp(24px,3vw,40px)"}}>
        <div><Mark text={v.story.marks[3]} /><h2 id="app-title-d" style={{...h2, maxWidth: "none"}}>{I(v.day.title)}</h2></div>
        <div style={split}>
          <div className="gc-wide gc-stick gc-stage" style={{position: "sticky", overflow: "hidden", borderRadius: radius.lg, background: ink}}>
            {items.map((_d, _i1) => (
              <div key={_i1} className={"m-scene gc-scene" + (_i1 ? "" : " is-now")}>
                <Village name={PLACES[_i1]} w={960} h={720} />
                <span aria-hidden="true" className="gc-place" style={{fontSize: fs.sm}}><Icon name="location_on" size="18px" />{I(v.photos.places[PHOTOS[PLACES[_i1]].place])}</span>
                <span aria-hidden="true" style={{position: "absolute", top: "20px", left: "20px", padding: "8px 16px", borderRadius: "999px", background: "#fff", color: ink, fontFamily: display, fontWeight: "700", fontSize: fs.lg, fontVariantNumeric: "tabular-nums"}}>{I(_d?.time)}</span>
                <div className="gc-scene-phone"><Phone src={`/assets/app-${SCREENS[_i1]}.webp`} w={640} h={676} alt="" cut /></div>
              </div>
            ))}
          </div>
          <div className="m-day">
            <ol style={{listStyle: "none", margin: "0", padding: "0"}}>
              {items.map((_d, _i1) => {
                const last = _i1 === items.length - 1;
                const time = <span style={{fontFamily: display, fontWeight: "700", fontSize: rsp(fs.xl, fs.md), lineHeight: "1.3", color: blue, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap"}}>{I(_d?.time)}</span>;
                const feature = <span style={{display: "inline-flex", alignItems: "center", gap: "8px", fontSize: fs.base, fontWeight: "700", color: blue}}>{_d?.icon ? <Icon name={_d.icon} size="22px" /> : null}{I(_d?.title)}</span>;
                return (
                  <li key={_i1} className={"m-moment" + (_i1 ? "" : " is-now")} style={{display: "grid", gridTemplateColumns: "20px minmax(0,1fr)", columnGap: rsp("24px", "14px"), color: blue}}>
                    <div aria-hidden="true" style={{position: "relative"}}>
                      <span className="gc-tl-dot" style={{position: "absolute", top: rsp("5px", "4px"), left: "2px", width: "16px", height: "16px", borderRadius: "50%", background: "#fff", border: "3px solid currentColor", boxSizing: "border-box", zIndex: "1"}} />
                      {last ? null : <span style={{position: "absolute", top: "14px", bottom: "-12px", left: "9px", width: "2px", background: line}} />}
                    </div>
                    <div style={{display: "flex", flexDirection: "column", gap: "8px", paddingBottom: last ? "0" : rsp("52px", "28px")}}>
                      <span style={{display: "flex", alignItems: "center", gap: "4px 16px", flexWrap: "wrap"}}>{time}{feature}</span>
                      <p style={{...body, color: ink, fontSize: fs.md}}>{I(_d?.story)}</p>
                      {_i1 % 3 ? null : <img className="gc-phone" src={`/assets/village-${PLACES[_i1]}-phone.webp`} alt="" width="640" height="320" loading="lazy" style={{width: "100%", height: "auto", borderRadius: radius.md, marginTop: "4px"}} />}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
        <p style={{...body, maxWidth: "none", paddingTop: "20px", borderTop: "1px solid " + line}}>{I(v.t?.appMore)}</p>
      </div>
    </section>
  );
}
