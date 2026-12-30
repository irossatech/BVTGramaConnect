// Site footer: every page melts into it. A real field near Eluru: its pale sky fades out of the page, its lower half into the
// navy that holds the motto, the page links, the tricolour as the line under them, privacy and terms. While the page scrolls
// to its end, the navy rises over the field and the words settle (scenes.css, "10."). On the home page it lies still at the
// bottom, behind the page, and shows as the page lifts off it at the end (.gc-foot-home). Only once the page has scrolled: a
// footer always on the screen would load its photo at the start.
import { I, list } from "../../shared/dc";
import type { View } from "../Site";
import { display, green, sun, ui } from "../ui/theme";
import { Icon, Village } from "../ui/parts";

export default function Footer({ v }: { v: View }) {
  const { fs, wrap, h2 } = ui(v);
  return (
    <footer className={"gc-dark gc-foot" + (v.page === "home" && !v.missing && v.scrolled ? " gc-foot-home" : "")} style={{color: "#fff"}}>
      <div className="gc-foot-view" aria-hidden="true"><div><Village name="eluru-field" phone w={1600} h={900} /></div><i /></div>
      <div style={{...wrap, position: "relative"}}>
        <div className="gc-foot-top">
          <div className="gc-foot-in">
            <div className="gc-foot-logo" style={{fontFamily: display, fontWeight: "700", fontSize: fs.base, letterSpacing: ".03em"}}>
              <img src="/assets/logo-mark-96.webp" alt="" width="44" height="44" style={{borderRadius: "18.5%"}} />{I(v.t?.brand)}
            </div>
            {/* It breaks between its three parts only, never inside one. */}
            <p lang="te" style={{...h2, marginTop: "16px", color: sun}}>{v.t.motto.split("… ").map((x, i, a) => <span key={x}>{x + (i < a.length - 1 ? "… " : "")}</span>)}</p>
          </div>
          <nav aria-label={v.t?.ariaFooter} className="gc-foot-nav" style={{fontSize: fs.base}}>
            {list(v.navItems).map((n, i) => <a key={i} href={n?.href} onClick={n?.link} style={{"--i": i}}><span>{I(n?.label)}</span></a>)}
          </nav>
        </div>
        <div className="gc-foot-line" aria-hidden="true"><i style={{background: "#E9791E"}} /><i style={{background: "#fff"}} /><i style={{background: green}} /></div>
        <div className="gc-foot-end gc-foot-in" style={{fontSize: fs.sm}}>
          <div>
            <a href={v.privacyHref} onClick={v.privacyLink}><span>{I(v.t?.footPrivacy)}</span></a>
            <a href={v.termsHref} onClick={v.termsLink}><span>{I(v.t?.footTerms)}</span></a>
          </div>
          {/* The year comes from the visitor's clock, so it is right every January without a rebuild. */}
          <p><span suppressHydrationWarning>{v.t?.copyright.replace("{year}", String(new Date().getFullYear()))}</span> <span style={{whiteSpace: "nowrap"}}><Icon name="bolt" size="16px" style={{color: "#f59a4a", verticalAlign: "-3px"}} /> {I(v.t?.devBy)} <a href="https://www.irossatech.com/contact" target="_blank" rel="noopener"><span>IrossaTech</span></a></span></p>
        </div>
      </div>
    </footer>
  );
}
