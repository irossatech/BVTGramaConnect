// FAQ page, as a chat: a question is the visitor's bubble on the left, its answer unfolds from the app on the right, one
// open at a time. The search box stays under the header while the questions scroll. Beside the title,
// five speech bubbles ask along (CSS in public/assets/scenes.css).
import { useState } from "react";
import { I } from "../../shared/dc";
import type { View } from "../Site";
import { blue, ink, sec, ui } from "../ui/theme";
import { arrow } from "../ui/parts";

const lines = { fill: "none", stroke: "currentColor", strokeWidth: "2.4", strokeLinecap: "round" } as const;

export default function Faq({ v }: { v: View }) {
  const { fs, wrap, h1, h3, lead, body, small, textBtn, field } = ui(v);
  const [q, setQ] = useState("");
  const word = q.trim().toLowerCase();
  const found = v.faqs.map((f, i) => ({ ...f, i })).filter((f) => !word || (f.q + " " + f.a).toLowerCase().includes(word));
  const column = {...wrap, maxWidth: "896px"};
  return (
    <>
    <section className="gc-dark gc-ask" style={{background: ink}}>
      <div className="gc-bubbles" aria-hidden="true"><i>?</i><i>?</i><i>?</i><i>?</i><i>?</i></div>
      <div style={{...column, position: "relative", display: "flex", flexDirection: "column", gap: "10px", animation: "mk-fade .25s ease-out"}}>
        <h1 style={{...h1, color: "#fff"}}>{I(v.t?.faqTitle)}</h1>
        <p style={{...lead, color: "#fff"}}>{I(v.t?.faqSub)}</p>
      </div>
    </section>
    <section style={{paddingBottom: sec}}>
      <div className="gc-find">
        <div style={{...column, position: "relative"}}>
          <svg {...lines} width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m16.5 16.5 4.5 4.5" /></svg>
          <input type="search" name="q" aria-label={v.t?.faqSearch} placeholder={v.t?.faqSearch} value={q} onChange={(e) => setQ(e.target.value)} style={{...field, height: "60px", padding: "0 20px 0 54px", borderRadius: "999px", boxShadow: "0 16px 32px -16px rgba(10,37,80,.45)"}} />
        </div>
      </div>
      <div style={{...column, display: "flex", flexDirection: "column", gap: "14px", paddingTop: "28px"}}>
        <p role="status" style={{...small, minHeight: "0"}}>{word ? found.length ? v.t.faqFound.replace("{n}", String(found.length)) : v.t.faqNone : null}</p>
        {found.map((f) => (
          <div key={f.i} className="gc-qa">
            <h2 style={{margin: "0", font: "inherit"}}>
              <button className="gc-faq" onClick={f.toggle} aria-expanded={f.open} aria-controls={"faq-" + f.i} style={{...h3, background: f.open ? blue : "#fff", color: f.open ? "#fff" : ink}}>
                <span>{I(f.q)}</span>
                <svg {...lines} width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" style={{flexShrink: "0", transition: "transform .25s var(--ease-out)", transform: f.rot}}><path d="M12 5v14M5 12h14" /></svg>
              </button>
            </h2>
            <div id={"faq-" + f.i} className="gc-reply" hidden={!f.open}>
              <p style={{...body, color: ink, maxWidth: "none"}}>{I(f.a)}</p>
              <img src="/assets/logo-mark-96.webp" alt="" width="40" height="40" loading="lazy" />
            </div>
          </div>
        ))}
        <div style={{...body, display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0 8px", marginTop: "16px", fontSize: fs.md}}>
          {I(v.t?.faqMore)}
          <a className="gc-link" href={v.contactHref} onClick={v.contactLink} style={textBtn}>{I(v.t?.contactUs)}{arrow}</a>
        </div>
      </div>
    </section>
    </>
  );
}
