// Site header: logo, menu (desktop and phone), language switch and Get the app. At the top it lies on the home photo, or
// is a plain white bar on the other pages; once the page scrolls it floats as a glass bar (SitePage.tsx .gc-glass).
import { I, list } from "../../shared/dc";
import type { View } from "../Site";
import { blue, display, greenText, gutter, ink, line, rsp, ui } from "../ui/theme";

export default function Header({ v }: { v: View }) {
  const { fs, wrap, pillDark } = ui(v);
  // The floating bar reaches this far past the content, so the logo and the last button never leave the page's edges.
  const out = rsp("20px", "8px");
  // Its own height stays 74 px, so the opened phone menu lies over the page and does not push it down.
  const glass = v.scrolled;
  return (
    <header className={v.over ? "gc-over" : undefined} style={{position: "sticky", top: "0", zIndex: "30", height: glass ? "74px" : undefined, boxSizing: "border-box", padding: glass ? `12px calc(${gutter} - ${out}) 0` : "0"}}>
      <div className={glass ? "gc-glass gc-float" : undefined} data-open={v.menuOpen || undefined} style={{position: "relative", overflow: "hidden", boxSizing: "border-box", maxWidth: glass ? "1224px" : "100%", margin: "0 auto", ...(glass ? {} : {background: v.over ? "transparent" : "#fff", border: "1px solid transparent", borderBottomColor: v.over ? "transparent" : line})}}>
      <div style={{...wrap, padding: glass ? "0 " + out : wrap.padding, height: glass ? "60px" : "72px", display: "flex", alignItems: "center", gap: "14px"}}>
        <a className="gc-logo" href={v.homeHref} onClick={v.homeLink} style={{display: "flex", alignItems: "center", gap: "10px", color: v.over ? "#fff" : ink, textDecoration: "none"}}>
          <img src="/assets/logo-mark-96.webp" alt="" width="40" height="40" style={{borderRadius: "18.5%"}} />
          <span style={{textAlign: "left"}}>
            <span style={{display: "block", fontFamily: display, fontWeight: "700", fontSize: fs.base, letterSpacing: ".03em", lineHeight: "1.15", whiteSpace: "nowrap"}}>{I(v.t?.brand)}</span>
            <span style={{display: "block", fontSize: fs.xs, fontWeight: "700", whiteSpace: "nowrap", color: v.over ? "#fff" : glass ? ink : greenText}}>{I(v.t?.taglineShort)}</span>
          </span>
        </a>
        <nav className="gc-nav-wide" aria-label={v.t?.ariaMain} style={{display: "flex", gap: "2px", marginLeft: "auto"}}>
            {list(v.navItems).map((_n, _i1) => (
              <a key={_i1} className="gc-nav" href={_n?.href} onClick={_n?.link} aria-current={_n?.on ? "page" : undefined} style={{display: "inline-flex", alignItems: "center", boxSizing: "border-box", height: "44px", padding: "0 12px", border: "0", borderRadius: "999px", cursor: "pointer", fontSize: fs.base, fontWeight: "700", lineHeight: "normal", textDecoration: "none", background: _n?.bg, color: _n?.color}}>{I(_n?.label)}</a>
            ))}
          </nav>
        <div className="gc-ctl" style={{display: "flex", alignItems: "center", gap: "12px"}}>
        {v.enOff ? null : <button className="gc-lang" onClick={v.toggleLang} aria-label={v.t?.langSwitch} style={{height: "44px", padding: "0 14px 0 12px", border: "1.5px solid " + (v.over ? "#fff" : blue), borderRadius: "999px", background: v.over || glass ? "transparent" : "#fff", color: v.over ? "#fff" : blue, fontWeight: "700", fontSize: fs.sm, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "6px"}}>
          <svg className="gc-globe" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5" /><path d="M2.5 12h19M12 2.5c2.6 2.6 4 6 4 9.5s-1.4 6.9-4 9.5c-2.6-2.6-4-6-4-9.5s1.4-6.9 4-9.5z" /></svg>
          {I(v.langLabel)}
        </button>}
        <button className="gc-pill gc-wide" onClick={v.getAppClick} style={{...(v.over ? {...pillDark, background: "#fff", borderColor: "#fff", color: ink} : pillDark), height: "44px", padding: "0 18px", whiteSpace: "nowrap"}}>{I(v.t?.getApp)}</button>
        <button className="gc-nav-phone" onClick={v.toggleMenu} aria-label={v.t?.ariaMenu} aria-expanded={v.menuOpen} style={{width: "44px", height: "44px", border: "0", background: "none", cursor: "pointer", color: v.over ? "#fff" : ink, display: "flex", alignItems: "center", justifyContent: "center"}}>
            <svg className="gc-burger" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></svg>
          </button>
        </div>
      </div>
      {v.menuOpen ? <nav aria-label={v.t?.ariaMain} style={{display: "flex", flexDirection: "column", padding: "8px 16px 16px", gap: "2px", borderTop: "1px solid " + line, animation: "mk-fade .15s ease-out"}}>
          {list(v.navItems).map((_n, _i1) => (
            <a key={_i1} className="gc-nav" href={_n?.href} onClick={_n?.link} aria-current={_n?.on ? "page" : undefined} style={{display: "flex", alignItems: "center", boxSizing: "border-box", height: "48px", padding: "0 14px", border: "0", borderRadius: "12px", cursor: "pointer", fontSize: fs.base, fontWeight: "700", lineHeight: "normal", textDecoration: "none", textAlign: "left", background: _n?.bg, color: _n?.color}}>{I(_n?.label)}</a>
          ))}
          <button className="gc-pill" onClick={v.getAppClick} style={{...pillDark, marginTop: "8px"}}>{I(v.t?.getApp)}</button>
        </nav> : null}
      </div>
    </header>
  );
}
