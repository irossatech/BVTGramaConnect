// Home, the opening: one full screen. Real villages taking turns behind everything (no made pictures: the owner wants nothing that looks AI-made), the promise with its rotating word, and
// the app's real home screen rising from the lower edge. The header (74 px with its edges) lies on the photo
// (Header.tsx `v.over`) until the page scrolls. Its last line is a ticker of the newest posts.
import { I, list } from "../../../shared/dc";
import type { View } from "../../Site";
import { display, ink, rsp, sun, ui } from "../../ui/theme";
import { Phone, Tricolour, StoreButtons, RotatingWord, Village } from "../../ui/parts";

export default function Hero({ v }: { v: View }) {
  const { fs, wrap, h2, lead } = ui(v);
  const heading = {...h2, fontFamily: display, color: "#fff", fontWeight: v.te ? "700" : "800", fontSize: v.te ? "clamp(min(28px,7.6vw),min(3.5vw,6.6vh),46px)" : "clamp(min(31px,8.4vw),min(4vw,7.6vh),56px)", lineHeight: v.te ? "1.34" : "1.06"};
  return (
    <section className="gc-hero gc-dark m-hero" style={{position: "relative", overflow: "hidden", display: "flex", flexDirection: "column", marginTop: "-74px", background: ink, color: "#fff"}}>
        <div className="m-hero-photo" style={{position: "absolute", inset: "-2% -2% 0"}}>
          <picture>
            <source media="(max-width:819.98px)" srcSet="/assets/village-maddi-hill-phone.webp" />
            <img src="/assets/village-maddi-hill.webp" alt={v.t?.villageImgAlt} width="1280" height="853" fetchPriority="high" style={{width: "100%", height: "100%", objectFit: "cover", objectPosition: "60% 100%", display: "block"}} />
          </picture>
          {/* Another village takes turns with it; fetched only once the visitor does something (never on 2G or data saver). */}
          {v.live ? <div className="gc-slides" aria-hidden="true"><Village name="perugugudem" phone w={1280} h={853} first /></div> : null}
        </div>
        {/* Navy over the sky keeps white text readable (over 7:1) while the village stays in full colour. */}
        <div aria-hidden="true" style={{position: "absolute", inset: "0", background: rsp("linear-gradient(180deg,rgba(10,37,80,.72),rgba(10,37,80,0) 30%),linear-gradient(90deg,rgba(10,37,80,.9),rgba(10,37,80,.74) 42%,rgba(10,37,80,0) 78%)", "linear-gradient(180deg,rgba(10,37,80,.9),rgba(10,37,80,.8) 62%,rgba(10,37,80,.15))")}} />
        <div style={{...wrap, position: "relative", flex: "1", display: "flex", flexDirection: rsp("row", "column") as "row", alignItems: "stretch", gap: rsp("clamp(32px,4vw,56px)", "32px"), paddingTop: rsp("72px", "96px")}}>
          <div className="m-hero-text" style={{flex: rsp("1 1 0", "none"), minWidth: "0", display: "flex", flexDirection: "column", justifyContent: "center", gap: "clamp(18px,2.8vh,28px)", padding: rsp("32px 0", "0")}}>
            {/* The rotating word has a line of its own, so the heading keeps its height whichever word shows (no layout
                shift, audit WEB-PERF-101, 2026-11-23). */}
            <h1 className="gc-in" style={{"--d": "0ms", ...heading}}>
              {I(v.t?.wordPre)}{" "}<RotatingWord words={v.words} />{v.t?.wordPost ? <>{" "}{I(v.t.wordPost)}</> : null}
            </h1>
            <p className="gc-in" style={{"--d": "90ms", ...lead, color: "#fff", maxWidth: "520px"}}>{I(v.t?.heroSub)}</p>
            <div className="gc-in" style={{"--d": "180ms"}}><StoreButtons v={v} dark /></div>
            <span className="gc-in" style={{"--d": "240ms", display: "inline-flex", alignItems: "center", gap: "10px", fontSize: fs.sm, fontWeight: "700"}}><Tricolour />{I(v.t?.heroBadge)}</span>
          </div>
          {/* Announcement waves spread from the phone: "chatimpu", the drum that used to bring the news. */}
          {/* On phones it takes all the height the text leaves, down to behind the ticker (24 px), so no screen size shows a gap
              under it; its lower part is cut off where there is less room, and it stands on the ticker where there is more. */}
          <div className="m-hero-phone" style={{position: "relative", alignSelf: rsp("flex-end", "center"), width: rsp("clamp(240px,25vw,330px)", "min(74vw,420px)"), marginBottom: "-24px", flex: rsp("none", "1 0 214px"), height: rsp("auto", "0"), display: "flex", flexDirection: "column"}}>
            <span className="gc-waves" aria-hidden="true"><i /><i /><i /></span>
            <div className="gc-in" style={{"--d": "120ms", position: "relative", marginTop: "auto"}}><Phone src="/assets/app-home.webp" small="/assets/app-home-phone.webp" w={640} h={676} alt={v.t.appHomeAlt} cut first /></div>
          </div>
        </div>
        {/* The ticker scrolls; it pauses on hover, and on a tap or keyboard focus (tabIndex), so phone and keyboard users
            can stop it too (audit WEB-A11Y-001). */}
        <div style={{position: "relative", background: ink, display: "flex", alignItems: "stretch", overflow: "hidden"}}>
          <span style={{flexShrink: "0", display: "flex", alignItems: "center", padding: "0 18px", background: "#E9791E", color: ink, fontWeight: "700", fontSize: fs.sm, position: "relative", zIndex: "1"}}>{I(v.tickerLabel)}</span>
          <div className="gc-ticker" tabIndex={0} role="region" aria-label={v.tickerLabel} style={{flex: "1", overflow: "hidden", padding: "14px 0"}}>
            <div className="gc-ticker-track" style={{display: "flex", width: "max-content"}}>
              {[0, 1].map(copy => (
                <div key={copy} aria-hidden={copy === 1} style={{display: "flex", gap: "40px", paddingRight: "40px", whiteSpace: "nowrap", fontSize: fs.sm}}>
                  {list(v.feed).map((_p, _i1) => <span key={_i1}><b style={{color: sun, fontWeight: "700"}}>{I(_p?.chip)}</b>{" · "}<span lang={_p?.lang}>{I(_p?.title)}</span>{_p?.meta ? <span style={{opacity: ".75"}}>{" · " + _p.meta}</span> : null}</span>)}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
  );
}
