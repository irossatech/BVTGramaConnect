// Home: what the app does besides news, as two panels and no samples: Services, with what happens after you ask, and Bills &
// Recharges, a paper bill stamped "Coming soon", because nothing can be paid yet. A panel rises a little as the page scrolls it in;
// when it is well on the screen its small picture plays once: the steps light up one by one and the last phone rings, the
// bill slides up and the stamp comes down on it. All of it is CSS (public/assets/scenes.css, 5b); the script only says when.
// Products are one quiet line below.
import { useEffect, useRef, useState } from "react";
import { I } from "../../../shared/dc";
import type { View } from "../../Site";
import { CAT, blue, card, headGap, ink, orangeText, panel, sec, ui } from "../../ui/theme";
import { Icon, IconDot, Mark, arrow } from "../../ui/parts";

const STEPS = ["smartphone", "admin_panel_settings", "call"] as const;

/** Whether a panel still waits to play. The page is built with everything in its end state, so nothing depends on the
 *  script; only a panel still below the screen is set back, and plays when 40 % of it is in sight. */
function useWait() {
  const ref = useRef<HTMLDivElement>(null);
  const [wait, setWait] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.IntersectionObserver || window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const seen = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio >= 0.4 || e.boundingClientRect.top < 0) {
        setWait(false);
        seen.disconnect();
      } else setWait(true);
    }, { threshold: [0, 0.4] });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return { ref, wait: wait ? " is-wait" : "" };
}

export default function Offers({ v }: { v: View }) {
  const { fs, wrap, h2, h3, lead, pill } = ui(v);
  const help = useWait(), bills = useWait();
  const title = {...h3, fontSize: h2.fontSize, lineHeight: h2.lineHeight};
  return (
    <section aria-labelledby="offers-title" style={{padding: sec + " 0 0"}}>
      <div style={{...wrap, display: "flex", flexDirection: "column", gap: headGap}}>
        <div><Mark text={v.story.marks[4]} /><h2 id="offers-title" style={h2}>{I(v.t.offerTitle)}</h2></div>
        <div className="gc-offers">
          <div ref={help.ref} className={"gc-offer gc-dark" + help.wait} style={{...panel, background: blue}}>
            <div className="gc-offer-text">
              <IconDot name="support_agent" color="#fff" size="56px" style={{color: blue}} />
              <h3 style={{...title, color: "#fff"}}>{I(v.t.offSvc)}</h3>
              <p style={{...lead, color: "#fff"}}>{I(v.t.offSvcD)}</p>
              <button className="gc-pill" onClick={v.getAppClick} style={{...pill, marginTop: "8px", border: "0", background: "#fff", color: ink}}>{I(v.t.getApp)}{arrow}</button>
            </div>
            <ol className="gc-steps" style={{fontSize: fs.base}}>
              {[v.t.offStep1, v.t.offStep2, v.t.offStep3].map((x, i) => (
                <li key={x} style={{"--i": i}}><span className="gc-step" aria-hidden="true"><Icon name={STEPS[i]} size="24px" /></span>{I(x)}</li>
              ))}
            </ol>
          </div>
          <div ref={bills.ref} className={"gc-offer" + bills.wait} style={card}>
            <div className="gc-offer-text">
              <IconDot name="receipt_long" color={CAT.schemes.color} size="56px" />
              <h3 style={title}>{I(v.t.offBills)}</h3>
              <p style={lead}>{I(v.t.offBillsD)}</p>
            </div>
            <div className="gc-bill">
              <div aria-hidden="true"><i /><i /><i /><i /></div>
              <b style={{fontSize: fs.md, color: orangeText}}>{I(v.t.comingSoon)}</b>
            </div>
          </div>
          <div className="gc-offer-line" style={card}>
            <IconDot name="inventory_2" color={CAT.location.color} size="56px" />
            <div><h3 style={title}>{I(v.t.offProd)}</h3><p style={lead}>{I(v.t.offProdD)}</p></div>
          </div>
        </div>
      </div>
    </section>
  );
}
