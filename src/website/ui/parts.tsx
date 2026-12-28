// Small pieces more than one section uses.
import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { I } from "../../shared/dc";
import type { View } from "../Site";
import type { PhotoName } from "../photos";
import type { IconName } from "./icons";
import { CAT, green, ink, radius, sun, ui } from "./theme";

/** The hero's word that changes every 3.2 s (the words come from renderVals(), `v.words`). It keeps its own turn so
 *  each change re-renders this word only, not the whole page (audit WEB-REACT-001). It stands still under reduced
 *  motion and while the tab is hidden. The exported HTML shows the first word, as before. */
export function RotatingWord({ words }: { words: View["words"] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const iv = window.setInterval(() => {
      if (!document.hidden) setI((n) => n + 1);
    }, 3200);
    return () => clearInterval(iv);
  }, []);
  return <Word key={i} w={words[i % words.length]} />;
}

// The icons' shapes (ui/icons.svg), read while the pages are built only: they are part of each page's HTML and of no script.
const SHAPES: string = typeof window === "undefined" ? (require("node:fs") as typeof import("node:fs")).readFileSync("src/website/ui/icons.svg", "utf8").replace(/^[\s\S]*?<symbol/, "<symbol").replace(/<\/svg>\s*$/, "").replace(/ id="/g, ' id="i-') : "";

/** Every icon's shape, once per page (SitePage.tsx). In the page itself because a file of its own arrived late and had the
 *  whole page laid out again (0.2 s on a slow phone). In the browser React leaves the HTML's shapes as they are. */
export function IconShapes() {
  return <svg aria-hidden="true" width="0" height="0" style={{position: "absolute"}} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: SHAPES }} />;
}

/** One icon in the text's colour. `size`: any CSS length. */
export function Icon({ name, size, style }: { name: IconName; size: string; style?: CSSProperties }) {
  return <svg aria-hidden="true" fill="currentColor" style={{flexShrink: "0", width: size, height: size, ...style}}><use href={"#i-" + name} /></svg>;
}

/** A white icon on a round of colour, as the app draws them. `size` is the round's (the hero's grows with its text). */
export function IconDot({ name, color, size, style }: { name: IconName; color: string; size: string; style?: CSSProperties }) {
  return <span aria-hidden="true" style={{display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: "0", width: size, height: size, borderRadius: "50%", background: color, color: "#fff", ...style}}><Icon name={name} size="58%" /></span>;
}

/** The home page's story: the time a part plays at. Its number is counted in CSS, so a part left out leaves no gap. */
export function Mark({ text }: { text: string }) {
  return <p className="gc-mark">{I(text)}</p>;
}

/** One of the village photos (photos.ts), filling its box. `phone`: it has a crop of its own for screens under 820 px. */
export function Village({ name, phone, w, h, first, alt = "" }: { name: PhotoName; phone?: boolean; w: number; h: number; first?: boolean; alt?: string }) {
  return (
    <picture>
      {phone ? <source media="(max-width:819.98px)" srcSet={`/assets/village-${name}-phone.webp`} /> : null}
      <img src={`/assets/village-${name}.webp`} alt={alt} width={w} height={h} loading={first ? undefined : "lazy"} decoding="async" style={{display: "block", width: "100%", height: "100%", objectFit: "cover"}} />
    </picture>
  );
}

/** A real screen of the app in a plain phone frame. `cut`: the phone stands behind its panel's lower edge.
 *  `small`: a lighter picture for screens under 820 px. */
export function Phone({ src, small, w, h, alt, cut, first }: { src: string; small?: string; w: number; h: number; alt: string; cut?: boolean; first?: boolean }) {
  const round = (r: number) => (cut ? `${r}px ${r}px 0 0` : r + "px");
  return (
    <div style={{boxSizing: "border-box", padding: cut ? "8px 8px 0" : "8px", borderRadius: round(32), background: ink, boxShadow: "0 24px 48px -20px rgba(10,37,80,.55)"}}>
      <picture>
        {small ? <source media="(max-width:819.98px)" srcSet={small} /> : null}
        <img src={src} alt={alt} width={w} height={h} loading={first ? undefined : "lazy"} fetchPriority={first ? "high" : undefined} style={{display: "block", width: "100%", height: "auto", borderRadius: round(24)}} />
      </picture>
    </div>
  );
}

/** One of the hero's words with its icon, on a line of its own. */
function Word({ w }: { w: View["words"][number] }) {
  return <span className="gc-word" style={{display: "block", whiteSpace: "nowrap", color: sun}}><IconDot name={CAT[w.cat].icon} color={CAT[w.cat].color} size="1em" style={{verticalAlign: "-.12em", marginRight: ".22em"}} />{I(w.text)}</span>;
}

/** The India tricolour as a small flag strip. */
export function Tricolour() {
  return <span aria-hidden="true" style={{display: "flex", height: "10px", width: "30px", borderRadius: "2px", overflow: "hidden", border: "1px solid rgba(0,0,0,.06)"}}><span style={{flex: "1", background: "#E9791E"}} /><span style={{flex: "1", background: "#fff"}} /><span style={{flex: "1", background: green}} /></span>;
}

/** The small "›" after a link that opens another page; it moves a little on hover. */
export const arrow = <span className="gc-arrow" aria-hidden="true">›</span>;

/** The green tick over a "done" message (Contact, Delete my wallet account). */
export const doneTick = (
  <span aria-hidden="true" style={{width: "56px", height: "56px", borderRadius: "50%", background: green, display: "flex", alignItems: "center", justifyContent: "center"}}>
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg>
  </span>
);

const storeIcons = {
  play: <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path fill="#32BBFF" d="M3.6 1.9 13.7 12 3.6 22.1c-.4-.2-.6-.6-.6-1.1V3c0-.5.2-.9.6-1.1z" /><path fill="#00D86E" d="M3.6 1.9c.3-.2.8-.2 1.2 0l11.9 6.9-3 3.2z" /><path fill="#FFC700" d="m16.7 8.8 3.6 2.1c.8.5.8 1.7 0 2.2l-3.6 2.1-3-3.2z" /><path fill="#FF3A44" d="m13.7 12 3 3.2-11.9 6.9c-.4.2-.9.2-1.2 0z" /></svg>,
  apple: <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" /></svg>,
};
const downloadIcon = <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12m0 0-5-5m5 5 5-5M5 21h14" /></svg>;
const twoLines = (cap: string, name: string) => <span style={{display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "3px", lineHeight: "1.15", textAlign: "left"}}><span style={{fontSize: "12px", fontWeight: "600", opacity: ".85"}}>{cap}</span><span style={{fontSize: "16px", fontWeight: "700"}}>{name}</span></span>;

/** How to get the app (the hero, and `dark`: the green download panel). Only what works is a button: the Android
 *  download until Google Play has the app, then each store with a link; a store without one is named in a line below. */
export function StoreButtons({ v, dark }: { v: View; dark?: boolean }) {
  const { fs, pill, textBtn } = ui(v);
  const quiet = dark ? "#fff" : ink;
  const big: CSSProperties = {...pill, height: "56px", padding: "0 24px 0 18px", gap: "12px", borderRadius: radius.md, border: "1.5px solid " + quiet, background: quiet, color: dark ? ink : "#fff"};
  return (
    <div className="gc-stores" style={{display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "10px"}}>
      <div style={{display: "flex", flexWrap: "wrap", gap: "12px"}}>
        {v.apkMain ? <a className="gc-pill" href={v.apkUrl} download onClick={v.apkClick} style={big}>{downloadIcon}{twoLines(v.t.apkLabel, v.t.getApp)}</a> : null}
        {v.stores.map((s) => <a key={s.icon} className="gc-pill" href={s.href} target="_blank" rel="noopener" style={big}>{storeIcons[s.icon]}{twoLines(s.pre, s.name)}</a>)}
      </div>
      {v.apkUrl && !v.apkMain ? <a className="gc-link" href={v.apkUrl} download onClick={v.apkClick} style={{...textBtn, color: quiet}}>{I(v.t.apkLabel)}</a> : null}
      {v.storesSoon ? <span style={{fontSize: fs.sm, lineHeight: "1.5", fontWeight: "600", color: quiet}}>{I(v.storesSoon)}</span> : null}
    </div>
  );
}
