// How it works, second part: a post's way to the phone. The section stays fixed on the screen while the visitor scrolls;
// the scroll takes one post card through five scenes (written, checked, sent to its area, put on record, on the phone),
// each with a movement of its own (public/assets/scenes.css, "Post's journey"). Only the step is state; the rest is CSS,
// so scrolling back plays it backwards. Reduced motion and very low screens: nothing is fixed, the steps are a plain list.
import { useEffect, useRef, useState } from "react";
import { I } from "../../../shared/dc";
import type { View } from "../../Site";
import { CAT, blue, display, greenText, ink, orangeText, ui } from "../../ui/theme";
import { Icon, IconDot, Phone } from "../../ui/parts";

// The colours of a village day, dark enough to read on for a while: sky, earth, water, night, field.
const STEPS = [
  { icon: "edit_square", color: blue },
  { icon: "schedule", color: orangeText },
  { icon: "location_on", color: CAT.location.color },
  { icon: "fact_check", color: ink },
  { icon: "smartphone", color: greenText },
] as const;
const LAST = STEPS.length - 1;
/** When the section is fixed: the same condition as in scenes.css. */
const FIXED = "(prefers-reduced-motion:no-preference) and (min-height:550px),(prefers-reduced-motion:no-preference) and (min-width:820px) and (min-height:480px)";
/** The record's lines: written, checked, sent. */
const LOG = ["edit_square", "verified", "notifications_active"] as const;

export default function PostJourney({ v }: { v: View }) {
  const { fs, h2, h3, lead, body } = ui(v);
  // -1: not there yet, the card waits below.
  const [step, setStep] = useState(0);
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const fixed = window.matchMedia(FIXED);
    const read = () => {
      const { top, height } = el.getBoundingClientRect(), view = window.innerHeight;
      setStep(!fixed.matches ? LAST : top > view * 0.45 ? -1 : Math.max(0, Math.min(LAST, Math.floor((-top / (height - view)) * STEPS.length))));
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => { window.removeEventListener("scroll", read); window.removeEventListener("resize", read); };
  }, []);

  const now = Math.max(0, step);
  return (
    <section ref={root} className="gc-go" data-step={step} style={{"--s": now}}>
      <div className="gc-go-view">
        <div aria-hidden="true">{STEPS.map((s, i) => <i key={i} className={i <= now ? "gc-go-bg is-on" : "gc-go-bg"} style={{background: s.color}} />)}</div>
        <div className="gc-go-grid">
          <div className="gc-go-head">
            <h2 style={{...h2, color: "#fff"}}>{I(v.t?.hwTitle)}</h2>
            <p style={{...lead, color: "#fff"}}>{I(v.t?.hwSub)}</p>
          </div>
          <div className="gc-go-stage" aria-hidden="true">
            <div className="gc-go-in">
              <div className="gc-go-rings">{[v.t?.l2, v.t?.l3, v.t?.l4].map((name, i) => <span key={i} style={{fontSize: fs.sm}}><b>{I(name)}</b></span>)}</div>
              <div className="gc-go-clock"><svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round"><circle cx="50" cy="50" r="45" pathLength="1" /><path d="M50 12v5M50 83v5M12 50h5M83 50h5" /><path className="gc-go-min" d="M50 50V22" /><path className="gc-go-hour" d="M50 50V34" /></svg><b style={{fontFamily: display}}>24</b></div>
              <ul className="gc-go-log">{LOG.map((n) => <li key={n}><IconDot name={n} color={blue} size="40px" /><i /><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={greenText} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12.5l5.5 5.5L20 7" pathLength="1" /></svg></li>)}</ul>
              <div className="gc-go-phone"><Phone src="/assets/app-home.webp" w={640} h={676} alt="" />
                <div className="gc-go-note"><img src="/assets/logo-mark-96.webp" alt="" width="36" height="36" loading="lazy" /><span><i /><i /></span><Icon name="notifications_active" size="24px" /></div>
              </div>
              <div className="gc-go-post"><img src="/assets/village-eluru-sunrise-phone.webp" alt="" width="200" height="100" loading="lazy" /><i /><i /><i />
                <span className="gc-go-pen"><IconDot name="edit_square" color={CAT.schemes.color} size="52px" /></span>
                <span className="gc-go-stamp"><IconDot name="verified" color={greenText} size="68px" /></span>
              </div>
            </div>
          </div>
          <div className="gc-go-num" aria-hidden="true" style={{fontFamily: display}}><span><b>{STEPS.map((_, i) => <i key={i}>{i + 1}</i>)}</b></span></div>
          <ol className="gc-go-text">
            {v.howDetails.map((r, i) => (
              <li key={i} className={i === now ? "is-now" : i < now ? "is-past" : undefined}>
                <h3 style={{...h3, fontSize: fs.xl, color: "#fff"}}>{r.title.split(" ").map((w, n) => <span key={n} style={{"--n": n}}><span>{w}</span>{" "}</span>)}</h3>
                <p style={{...body, color: "#fff"}}>{I(r.desc)}</p>
              </li>
            ))}
          </ol>
          <div className="gc-go-rail" aria-hidden="true"><i />{STEPS.map((x, i) => <span key={i} className={i <= now ? "is-done" : undefined} style={{color: i <= now ? STEPS[now].color : "#fff"}}><Icon name={x.icon} size="22px" /></span>)}<b><Icon name={STEPS[now].icon} size="26px" /></b></div>
        </div>
      </div>
    </section>
  );
}
