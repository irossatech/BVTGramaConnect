// Privacy policy and Terms: one layout, opened like the FAQ. A navy opening with the title and a switch between the two; the
// four things most people want to know; then the full text on one white sheet. The list of its parts stays beside it (on a
// phone: a button under the header that opens the list) and marks the one being read (motion.ts). Styles: scenes.css, "9.".
// Terms ends with who took the village photos.
import type { ReactNode } from "react";
import { I } from "../../shared/dc";
import type { View } from "../Site";
import { PHOTOS, type Credit } from "../photos";
import { CAT, blue, card, display, ink, sec, ui } from "../ui/theme";
import { Icon, IconDot, arrow } from "../ui/parts";

/** The icons of "In short", in the order of its texts (locales: legal.privacy.short, legal.terms.short). */
const SHORT = {
  privacy: ["newspaper", "support_agent", "verified", "edit_square"],
  terms: ["smartphone", "edit_square", "call", "stars"],
} as const;
const COLORS = [CAT.news.color, CAT.location.color, CAT.announce.color, CAT.schemes.color];

/** "Crash reports: if the app stops…" -> its name and the rest. Only for a list where most lines start with a name. */
const named = (list: string[]) => {
  const rows = list.map((x) => /^([^:]{2,45}): (.+)$/s.exec(x)).map((m) => (m && m[1].split("(").length === m[1].split(")").length ? m : null));
  return rows.filter(Boolean).length > list.length / 2 ? rows : list.map(() => null);
};

export default function Legal({ v, legal }: { v: View; legal: NonNullable<View["legal"]> }) {
  const { fs, wrap, h1, h3, lead, body, small, pill, pillLight, link } = ui(v);
  const credits: Credit[] = Object.values(PHOTOS);
  const page = v.page === "privacy" ? "privacy" : "terms";
  const text = {...body, maxWidth: "70ch"};
  const h2 = {...h3, fontSize: fs.xl};
  const parts = [...legal.sections.map((s, i) => ({ id: "part-" + (i + 1), n: String(i + 1), h: s.h })), ...(page === "terms" ? [{ id: "photos", n: "", h: v.photos.title }] : [])];
  const list = (done?: (e: HTMLElement) => void) => parts.map((p) => <a key={p.id} className="m-toc" href={"#" + p.id} onClick={(e) => done?.(e.currentTarget)}><b>{p.n}</b><span>{I(p.h)}</span></a>);
  const head = (n: ReactNode, h: string) => <h2 style={h2}><span className="gc-num" aria-hidden="true">{n}</span><span>{I(h)}</span></h2>;
  const tab = (on: boolean, name: string, href: string, onClick: View["termsLink"]) => (
    <a className="gc-pill" href={href} onClick={onClick} aria-current={on ? "page" : undefined} style={{...pill, ...(on ? {background: "#fff", color: ink} : {color: "#fff"})}}>{I(name)}</a>
  );
  return (
    <>
      <section className="gc-dark gc-legal-top" style={{background: ink}}>
        <div style={{...wrap, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "12px", animation: "mk-fade .25s ease-out"}}>
          <nav className="gc-legal-tabs" aria-label={v.t.footPrivacy + ", " + v.t.footTerms}>
            {tab(page === "privacy", v.t.footPrivacy, v.privacyHref, v.privacyLink)}
            {tab(page === "terms", v.t.footTerms, v.termsHref, v.termsLink)}
          </nav>
          <h1 style={{...h1, color: "#fff"}}>{I(legal.title)}</h1>
          <p style={{...lead, color: "#fff"}}>{I(legal.intro)}</p>
          <p style={{...small, color: "#fff", fontWeight: "700"}}>{I(legal.updated)}</p>
        </div>
      </section>
      <section style={{paddingBottom: sec}}>
        <div style={wrap}>
          <div className="gc-short" style={card}>
            <h2 style={h2}>{I(v.legalWords.short)}</h2>
            <ul style={{fontSize: fs.base}}>
              {legal.short.map((x, i) => <li key={x} style={{"--i": i}}><IconDot name={SHORT[page][i]} color={COLORS[i]} size="44px" /><span>{I(x)}</span></li>)}
            </ul>
          </div>
        </div>
        <details className="gc-phone gc-jump">
          <summary style={{fontFamily: display, fontSize: fs.base}}>{I(v.legalWords.parts)}<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={blue} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
          <nav className="gc-toc" aria-label={v.legalWords.parts}>{list((a) => a.closest("details")?.removeAttribute("open"))}</nav>
        </details>
        <div className="gc-legal" style={wrap}>
          <div className="gc-wide gc-stick">
            <p style={{...h3, padding: "0 12px 8px"}}>{I(v.legalWords.parts)}</p>
            <nav className="gc-toc" aria-label={v.legalWords.parts}>{list()}</nav>
          </div>
          <article className="gc-sheet" style={card}>
            {legal.note ? <p style={small}>{I(legal.note)}</p> : null}
            {legal.sections.map((s, i) => (
              <section key={i} id={"part-" + (i + 1)} className="m-part">
                {head(i + 1, s.h)}
                {s.body.map((b, j) => {
                  if (!b.list) return <p key={j} style={text}>{I(b.text)}</p>;
                  const names = named(b.list);
                  return <ul key={j} className={names.some(Boolean) ? "gc-named" : undefined} style={text}>{b.list.map((li, k) => {
                    const m = names[k];
                    return <li key={k}>{m ? <><b>{I(m[1])}</b>{I(m[2][0].toUpperCase() + m[2].slice(1))}</> : I(li)}</li>;
                  })}</ul>;
                })}
              </section>
            ))}
            {page === "terms" ? <section id="photos" className="m-part">
              {head(<Icon name="photo_camera" size="18px" />, v.photos.title)}
              <p style={text}>{I(v.photos.note)}</p>
              <ul className="gc-credits" style={{...text, maxWidth: "none"}}>
                {credits.map((c) => <li key={c.file}><a href={"https://commons.wikimedia.org/wiki/File:" + c.file} target="_blank" rel="noopener" style={link}>{I(v.photos.places[c.place])}</a>{" – "}{c.by}{", "}<a href={`https://creativecommons.org/licenses/by-sa/${c.v}/`} target="_blank" rel="noopener" style={link}>CC BY-SA {c.v}</a></li>)}
              </ul>
            </section> : null}
            <a className="gc-pill" href={v.contactHref} onClick={v.contactLink} style={{...pillLight, alignSelf: "flex-start"}}>{I(v.t.contactUs)}{arrow}</a>
          </article>
        </div>
      </section>
    </>
  );
}
