// Home, the story's second part: what happens today, as three tall photo panels in the order the news goes (the Panchayat
// writes, an admin checks, village people read): on wide screens the one that is pointed at or pressed
// widens and tells its story, the others wait as narrow strips; on phones all three are open and swiped sideways. Open or
// closed is CSS (SitePage.tsx, .gc-role), so the exported page is right at every width. While they are in view they take
// turns by themselves (owner's request, 24 Dec 2026): not under a mouse or the keyboard, not once a visitor has swiped,
// and not under reduced motion.
import { useEffect, useRef, useState } from "react";
import { I } from "../../../shared/dc";
import type { View } from "../../Site";
import { headGap, ink, sec, ui } from "../../ui/theme";
import { Mark, Icon, Village, arrow } from "../../ui/parts";

const LOOK = [
  { icon: "edit_square", photo: "pulletikurru" },
  { icon: "admin_panel_settings", photo: "araku-valley" },
  { icon: "smartphone", photo: "kothapeta-straw" },
] as const;

/** How long one panel stays open, in half seconds. */
const STAY = 8;

export default function Audiences({ v }: { v: View }) {
  const { fs, wrap, h2, h3, lead, body, pill, pillLight } = ui(v);
  const [open, setOpen] = useState(0);
  const row = useRef<HTMLDivElement>(null);
  const left = useRef(0); // phones: where the row was last moved to
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let shown = 0;
    const iv = window.setInterval(() => {
      const el = row.current;
      if (!el) return;
      const { top, bottom } = el.getBoundingClientRect(), view = window.innerHeight;
      const wait = document.hidden || top > view * 0.7 || bottom < view * 0.3 || el.matches(":hover, :focus-within");
      shown = wait ? 0 : shown + 1;
      if (shown < STAY) return;
      const strip = el.scrollWidth > el.clientWidth + 1;
      if (strip && Math.abs(el.scrollLeft - left.current) > 24) return clearInterval(iv);
      const next = (open + 1) % el.children.length;
      if (strip) {
        const x = (i: number) => el.children[i].getBoundingClientRect().left;
        left.current = Math.min(x(next) - x(0), el.scrollWidth - el.clientWidth);
        el.scrollTo({ left: left.current, behavior: "smooth" });
      }
      setOpen(next);
    }, 500);
    return () => clearInterval(iv);
  }, [open]);
  const cta = {...pill, alignSelf: "flex-start", marginTop: "10px", border: "1.5px solid #fff", background: "#fff", color: ink};
  return (
    <section style={{background: "#fff", padding: sec + " 0"}}>
      <div style={{...wrap, display: "flex", flexDirection: "column", gap: headGap}}>
        <div style={{display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: headGap}}>
          <div style={{flex: "1 1 280px"}}>
            <Mark text={v.story.marks[1]} />
            <h2 style={h2}>{I(v.t?.whoTitle)}</h2>
            <p style={{...lead, marginTop: "8px"}}>{I(v.story.today)}</p>
          </div>
          <a className="gc-pill" href={v.howHref} onClick={v.howLink} style={pillLight}>{I(v.t?.howMore)}{arrow}</a>
        </div>
        <div ref={row} className="gc-roles">
          {v.audiences.map((a, i) => {
            const look = LOOK[i];
            return (
              <article key={a.title} tabIndex={-1} className={"gc-role gc-dark" + (i === open ? " is-open" : "")} onPointerEnter={(e) => { if (e.pointerType === "mouse") setOpen(i); }}>
                <Village name={look.photo} w={900} h={600} />
                <div className="gc-role-shade" aria-hidden="true" />
                <div className="gc-role-head" style={{fontSize: fs.base, fontWeight: "700"}}><span><Icon name={look.icon} size="24px" /></span><b>{I(a.kicker)}</b></div>
                <div className="gc-role-body">
                  <h3 style={{...h3, fontSize: h2.fontSize, color: "#fff"}}>{I(a.title)}</h3>
                  <p style={{...body, color: "#fff"}}>{I(a.desc)}</p>
                  {a.href ? <a className="gc-pill" href={a.href} onClick={a.link} style={cta}>{I(a.cta)}{arrow}</a> : <button className="gc-pill" onClick={v.getAppClick} style={cta}>{I(a.cta)}{arrow}</button>}
                </div>
                {/* Covers a closed strip only (CSS): press it, or reach it with Tab, to open the panel. */}
                <button className="gc-role-open" aria-label={a.kicker + ": " + a.title} onClick={(e) => { setOpen(i); e.currentTarget.parentElement?.focus({ preventScroll: true }); }} />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
