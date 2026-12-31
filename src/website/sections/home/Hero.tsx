// Home, the opening: the village tree at dusk (Araku; one real photo, nothing made). The tree has the left side; the message
// stands large on the right, its last word changing with its category's icon, and each lower corner has a text of its own:
// what the app brings, and how to get it (owner, 29 Dec 2026). The header (74 px with its edges) lies on the photo
// (Header.tsx `v.over`) until the page scrolls. The news line stays in sight on the first screen whatever its height.
// CSS: public/assets/scenes.css, "0. The opening".
import { useEffect, useState } from "react";
import { I, list } from "../../../shared/dc";
import type { View } from "../../Site";
import { CAT, display, ink, rsp, sun, ui } from "../../ui/theme";
import { Icon, IconDot, Tricolour, StoreButtons } from "../../ui/parts";

/** The title's word with its icon, a new one every 3.2 s. It keeps its own turn, so a change renders this word only, not the whole page
 *  (audit WEB-REACT-001). It stands still under reduced motion and while the tab is hidden. */
function RotatingWord({ words }: { words: View["words"] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const iv = window.setInterval(() => {
      if (!document.hidden) setI((n) => n + 1);
    }, 3200);
    return () => clearInterval(iv);
  }, []);
  const w = words[i % words.length];
  return <span key={i} className="gc-word" style={{display: "block", whiteSpace: "nowrap", color: sun}}><IconDot name={CAT[w.cat].icon} color={CAT[w.cat].color} size="1em" style={{verticalAlign: ".05em", marginRight: ".22em"}} />{I(w.text)}</span>;
}

export default function Hero({ v }: { v: View }) {
  const { fs, wrap, h2, h3, body } = ui(v);
  const heading = {...h2, fontFamily: display, color: "#fff", fontWeight: v.te ? "700" : "800", fontSize: v.te ? rsp("min(4.8vw,11vh,70px)", "min(8.3vw,60px)") : rsp("min(5.2vw,12.5vh,76px)", "min(8.8vw,64px)"), lineHeight: v.te ? "1.32" : "1.06", letterSpacing: v.te ? "0" : "-.025em"};
  return (
    <section className="gc-hero gc-dark m-hero" style={{background: ink}}>
        <div className="gc-hero-photo m-hero-photo">
          {/* The -2x files are for sharp screens; the 912 px one fits budget phones (720 px wide screens). ?v=2: /assets/ is cached for 30 days. */}
          <picture>
            <source media="(max-width:819.98px)" srcSet="/assets/village-araku-evening-phone.webp?v=2 912w, /assets/village-araku-evening-phone-2x.webp 1240w" sizes="max(103vw, 60vh)" />
            <img src="/assets/village-araku-evening.webp" srcSet="/assets/village-araku-evening.webp 1920w, /assets/village-araku-evening-2x.webp 2880w" sizes="max(103vw, 180vh)" alt={v.t?.heroImgAlt} width="1920" height="1101" fetchPriority="high" />
          </picture>
        </div>
        <div className="gc-hero-in m-hero-text" style={wrap}>
          {/* Sizes: the longest word (Telugu "news") fits with the phone's own, wider Telugu font too, before ours has loaded. The rotating word has a line of its own, so the heading keeps its height whichever word shows (no layout
              shift, audit WEB-PERF-101, 2026-11-23). */}
          <h1 style={heading}>
            {I(v.t?.wordPre)}{" "}<RotatingWord words={v.words} />{v.t?.wordPost ? <>{" "}{I(v.t.wordPost)}</> : null}
          </h1>
          <div className="gc-hero-corners">
            <div className="gc-corner">
              <p style={{...h3, fontSize: rsp(fs.lg, fs.sm), color: "#fff", display: "flex", alignItems: "center", gap: "10px"}}><Tricolour />{I(v.t?.heroBadge)}</p>
              <p style={{...body, color: "#fff"}}>{I(v.t?.heroSub)}</p>
            </div>
            <div className="gc-corner"><StoreButtons v={v} dark /></div>
          </div>
        </div>
        {/* The ticker scrolls; it pauses on hover, and on a tap or keyboard focus (tabIndex), so phone and keyboard users
            can stop it too (audit WEB-A11Y-001). */}
        <div className="gc-hero-news" style={{fontSize: fs.sm}}>
          <b>{I(v.tickerLabel)}</b>
          <div className="gc-ticker" tabIndex={0} role="region" aria-label={v.tickerLabel}>
            <div className="gc-ticker-track">
              {[0, 1].map(copy => (
                <div key={copy} aria-hidden={copy === 1}>
                  {list(v.feed).map((_p, _i1) => <span key={_i1}><Icon name={CAT[_p.cat].icon} size="18px" style={{color: sun, verticalAlign: "-4px", marginRight: "8px"}} /><b style={{color: sun}}>{I(_p?.chip)}</b>{" · "}<span lang={_p?.lang}>{I(_p?.title)}</span>{_p?.meta ? <span style={{opacity: ".75"}}>{" · " + _p.meta}</span> : null}</span>)}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
  );
}
