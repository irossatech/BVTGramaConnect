// Home: invite friends, earn points (the app's optional wallet), as a wallet with three cards in it: the three things to
// do. The section stays fixed while the visitor scrolls; the scroll pulls the cards out one after the other, and with the
// last one the points drop in. A tap on a card goes to it. Low screens: nothing is fixed, the cards open as the wallet
// passes. Reduced motion: they open by tapping only. The amounts are the server's own (GET /app-config/) and are left
// out until they arrive, or when one is 0. Not drawn at all while the Super Admin has the wallet switched off.
import { useEffect, useRef, useState } from "react";
import { I } from "../../../shared/dc";
import type { View } from "../../Site";
import { CAT, blue, display, greenText, ink, split, ui } from "../../ui/theme";
import { Mark, Icon } from "../../ui/parts";

const STEPS = [
  { icon: "account_balance_wallet", color: blue },
  { icon: "share", color: CAT.location.color },
  { icon: "stars", color: CAT.schemes.color },
] as const;
const LAST = STEPS.length - 1;
/** When the section is fixed: the same condition as in scenes.css. */
const FIXED = "(prefers-reduced-motion:no-preference) and (min-height:600px),(prefers-reduced-motion:no-preference) and (min-width:820px) and (min-height:480px)";

export default function Points({ v }: { v: View }) {
  const { fs, wrap, h2, h3, body, small } = ui(v);
  const [open, setOpen] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const p = v.points;
  const shown = !!p;

  useEffect(() => {
    const el = track.current;
    if (!el || window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const fixed = window.matchMedia(FIXED);
    let was = 0; // a card opened by a tap stays open until the scroll reaches another one
    const read = () => {
      const { top, height } = el.getBoundingClientRect(), view = window.innerHeight;
      const far = fixed.matches ? -top / (height - view) : (view * 0.6 - top) / (view * 0.6);
      const now = Math.max(0, Math.min(LAST, Math.floor(far * STEPS.length)));
      if (now !== was) setOpen((was = now));
    };
    requestAnimationFrame(read); // not now: measuring while the page starts costs a slow phone an extra layout
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => { window.removeEventListener("scroll", read); window.removeEventListener("resize", read); };
  }, [shown]);

  if (!p) return null;
  const pick = (i: number) => {
    const el = track.current;
    if (!el || !window.matchMedia(FIXED).matches) return setOpen(i);
    const { top, height } = el.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + top + ((i + 0.5) / STEPS.length) * (height - window.innerHeight) });
  };
  const worth = <p className="gc-worth"><i aria-hidden="true"><Icon name="stars" size="20px" /></i><span style={{fontSize: fs.sm}}><b style={{fontFamily: display, fontSize: fs.md}}>{I(p.rate)}</b>{I(v.t?.ptRateOn)}</span></p>;
  return (
    <section aria-labelledby="points-title">
      <div ref={track} className="gc-points" data-step={open}>
        <div className="gc-points-view">
          <div className="gc-points-grid" style={{...wrap, ...split, alignItems: "center"}}>
            <div style={{display: "flex", flexDirection: "column", gap: "14px"}}>
              <div><Mark text={v.story.marks[5]} /><h2 id="points-title" style={h2}>{I(v.t?.ptTitle)}</h2></div>
              {p.amounts.length ? <ul className="gc-sums">{p.amounts.map((a, i) => (
                <li key={a.label} style={{"--i": i, fontSize: fs.base}}><b style={{fontFamily: display, fontSize: fs.xl}}><span>{"+" + a.n}</span></b><span>{I(a.label)}{a.note ? <small className="gc-wide" style={{fontSize: fs.sm}}>{I(a.note)}</small> : null}</span></li>
              ))}</ul> : null}
              <div className="gc-wide">{worth}</div>
              <p className="gc-wide" style={small}>{I(v.t?.ptSub)}</p>
              {p.pilot ? <p className="gc-wide" style={{...small, fontWeight: "700", color: ink}}>{I(v.t?.ptPilot)}</p> : null}
            </div>
            <div className="gc-wallet-stage">
              <div className="gc-wallet">
                <ol>
                  {p.steps.map((x, i) => (
                    <li key={x.title} className={i === open ? "is-open" : i < open ? "is-done" : undefined} style={{"--i": i, background: STEPS[i].color}}>
                      <h3 style={{...h3, fontSize: fs.md, color: "#fff"}}><button type="button" aria-expanded={i === open} aria-controls={"pt-" + i} onClick={() => pick(i)}><Icon name={STEPS[i].icon} size="24px" /><span>{I(x.title)}</span>
                        <b aria-hidden="true">{i < open ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={greenText} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12.5l5.5 5.5L20 7" pathLength="1" /></svg> : i + 1}</b></button></h3>
                      <div id={"pt-" + i}><p style={{...body, color: "#fff"}}>{I(x.desc)}</p></div>
                    </li>
                  ))}
                </ol>
                {open === LAST ? <div className="gc-coins" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((n) => <i key={n} style={{"--i": n}}><Icon name="stars" size="22px" /></i>)}</div> : null}
                <div className="gc-wallet-front" style={{fontFamily: display, fontSize: fs.md}}><img src="/assets/logo-mark-96.webp" alt="" width="36" height="36" loading="lazy" />Grama Connect</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="gc-points-more gc-phone" style={{...wrap, display: "flex", flexDirection: "column", gap: "10px"}}>
        {worth}
        <p style={small}>{I(v.t?.ptSub)}</p>
        {p.pilot ? <p style={{...small, fontWeight: "700", color: ink}}>{I(v.t?.ptPilot)}</p> : null}
      </div>
    </section>
  );
}
