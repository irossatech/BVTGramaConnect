// Home: the download panel (green, so it never runs into the footer's tricolour strip).
import { I } from "../../../shared/dc";
import type { View } from "../../Site";
import { display, greenText, ink, panel, radius, sec, ui } from "../../ui/theme";
import { StoreButtons } from "../../ui/parts";

export default function Download({ v }: { v: View }) {
  const { fs, wrap, h2, lead, pill } = ui(v);
  return (
    <section id="get-app" style={{padding: sec + " 0"}}>
      <div style={wrap}>
        <div className="m-drum gc-dark" style={{...panel, position: "relative", overflow: "hidden", background: greenText}}>
          {/* Announcement waves: a drum's sound spreading out, the app's own idea of "chatimpu" */}
          <svg aria-hidden="true" width="480" height="480" viewBox="0 0 480 480" fill="none" style={{position: "absolute", right: "-240px", bottom: "-240px", pointerEvents: "none"}}>
            {[70, 120, 170, 220].map((r, i) => <circle key={r} className="m-wave" cx="240" cy="240" r={r} stroke="#fff" strokeOpacity={0.18 - i * 0.035} strokeWidth="1.5" />)}
            <circle cx="240" cy="240" r="34" fill="#f2dd3d" fillOpacity=".9" />
          </svg>
          <div className="gc-dl-head" style={{position: "relative", display: "flex", alignItems: "center", gap: "20px", flex: "1 1 420px", minWidth: "0"}}>
            <img src="/assets/logo-mark-96.webp" alt="" width="64" height="64" loading="lazy" style={{flexShrink: "0", borderRadius: "18.5%"}} />
            <div style={{display: "flex", flexDirection: "column", gap: "8px", minWidth: "0"}}>
              <h2 style={{...h2, color: "#fff"}}>{I(v.t?.ctaTitle)}</h2>
              <p style={{...lead, color: "#fff"}}>{I(v.t?.ctaSub)}</p>
            </div>
          </div>
          <div className="gc-dl-actions" style={{position: "relative"}}><StoreButtons v={v} dark /></div>
          {/* An invite link's friend's code (BVTGC-141; mockup website.html frame 1): shown for a well-formed code only. */}
          {v.friendCode ? <div style={{position: "relative", flex: "1 1 100%", boxSizing: "border-box", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px 20px", padding: "16px 20px", borderRadius: radius.md, background: "rgba(0,0,0,.12)", border: "1.5px dashed rgba(255,255,255,.65)"}}>
              <div style={{display: "flex", flexDirection: "column", gap: "2px", minWidth: "0"}}>
                <span style={{fontSize: fs.sm, fontWeight: "700"}}>{I(v.t?.refLabel)}</span>
                <span style={{fontFamily: display, fontWeight: "700", fontSize: "26px", letterSpacing: ".12em"}}>{I(v.friendCode)}</span>
                <span style={{fontSize: fs.sm}}>{I(v.t?.refHint)}</span>
              </div>
              <button className="gc-pill" onClick={v.copyCode} style={{...pill, marginLeft: "auto", border: "1.5px solid #fff", background: "#fff", color: ink}}>{I(v.t?.refCopy)}</button>
            </div> : null}
        </div>
      </div>
    </section>
  );
}
