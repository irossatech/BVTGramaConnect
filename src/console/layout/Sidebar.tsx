// The navy side bar: logo, the pages this user may open in four short groups, the footer note. The logo and the
// note stay in place and only the list scrolls. Below 900 px it is a drawer (AppShell.tsx). Styles: ConsolePage.tsx.
import { useEffect, useRef } from "react";
import { I, list } from "../../shared/dc";
import type { View } from "../Console";

export default function Sidebar({ v }: { v: View }) {
  const nav = useRef<HTMLElement>(null);
  // A short screen: the page you are on is never out of sight in the list (Back, a link from another page).
  // Not scrollIntoView: Chrome then starts the next Tab from that row, past "Skip to content".
  useEffect(() => {
    const box = nav.current, row = box?.querySelector("[aria-current]");
    if (!box || !row) return;
    const b = box.getBoundingClientRect(), r = row.getBoundingClientRect();
    if (r.top < b.top) box.scrollTop -= b.top - r.top + 12;
    else if (r.bottom > b.bottom) box.scrollTop += r.bottom - b.bottom + 12;
  }, [v.pageTitle, v.navOpen]);
  return (
    <aside id="sa-nav" className="sa-side" aria-label="Side bar">
      <div className="sa-side-head">
        <img src="/assets/logo-mark-192.webp" alt="" width="40" height="40" style={{borderRadius: "18.5%"}} />
        <div style={{flex: "1", minWidth: "0"}}>
          <div style={{fontFamily: "'Rubik',sans-serif", fontWeight: "700", fontSize: "15px", lineHeight: "1.25"}}>Grama Connect</div>
          <div style={{fontSize: "12px", color: "#c3cede"}}>Super Admin Console</div>
        </div>
        <button className="sa-side-close" onClick={v.toggleNav} aria-label="Close menu">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12" /></svg>
        </button>
      </div>
      <nav ref={nav} aria-label="Console" className="sa-side-list">
        {list(v.navGroups).map((g) => (
          <div key={g.label} role="group" aria-label={g.label || "Overview"} className="sa-side-group">
            {g.label ? <div aria-hidden="true" className="sa-side-label">{I(g.label)}</div> : null}
            {list(g.items).map((n) => (
              <button key={n.label} className="sa-navb" onClick={n.go} aria-current={n.on ? "page" : undefined} aria-label={n.waits ? n.label + ", " + n.waits : undefined}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={n.d} /></svg>
                <span>{I(n.label)}</span>
                {n.count ? <b title={n.waits}>{I(n.count)}</b> : null}
              </button>
            ))}
          </div>
        ))}
      </nav>
      <div className="sa-side-foot"><span lang="te">మన గ్రామం – మన సేవలు – మన అభివృద్ధి</span><br />v2.4 · Andhra Pradesh</div>
    </aside>
  );
}
