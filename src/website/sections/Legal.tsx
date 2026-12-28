// Privacy policy and Terms: one document layout. The title and the links stay on the left (desktop), the text runs on
// the right (Terms ends with who took the village photos). On wide screens the list of its parts is there too and marks the one being read (motion.ts).
import { I } from "../../shared/dc";
import type { View } from "../Site";
import { PHOTOS, type Credit } from "../photos";
import { greenText, headGap, line, sec, split, ui } from "../ui/theme";
import { arrow } from "../ui/parts";

export default function Legal({ v, legal }: { v: View; legal: NonNullable<View["legal"]> }) {
  const { wrap, h1, h3, lead, body, small, textBtn, link } = ui(v);
  const credits: Credit[] = Object.values(PHOTOS);
  const text = {...body, maxWidth: "68ch"};
  const privacy = v.page === "privacy";
  return (
    <section style={{padding: sec + " 0"}}>
        <article style={{...wrap, ...split, animation: "mk-fade .25s ease-out"}}>
          <header className="gc-stick" style={{display: "flex", flexDirection: "column", gap: "12px"}}>
            <h1 style={h1}>{I(legal.title)}</h1>
            <p style={{...small, fontWeight: "600"}}>{I(legal.updated)}</p>
            <div style={{display: "flex", flexWrap: "wrap", gap: "0 24px"}}>
              <a className="gc-link" href={privacy ? v.termsHref : v.privacyHref} onClick={privacy ? v.termsLink : v.privacyLink} style={textBtn}>{I(privacy ? v.t?.footTerms : v.t?.footPrivacy)}{arrow}</a>
              <a className="gc-link" href={v.contactHref} onClick={v.contactLink} style={textBtn}>{I(v.t?.contactUs)}{arrow}</a>
            </div>
            <nav className="gc-wide gc-toc" aria-label={legal.title}>
              {legal.sections.map((sec, i) => <a key={i} className="m-toc" href={"#part-" + (i + 1)}>{i + 1}. {I(sec.h)}</a>)}
            </nav>
          </header>
          <div style={{display: "flex", flexDirection: "column", gap: headGap}}>
            <p style={lead}>{I(legal.intro)}</p>
            {legal.note ? <p style={small}>{I(legal.note)}</p> : null}
            {legal.sections.map((sec, i) => (
              <section key={i} id={"part-" + (i + 1)} className="m-part" style={{borderTop: "1px solid " + line, paddingTop: "24px", display: "flex", flexDirection: "column", gap: "12px"}}>
                <h2 style={h3}><span style={{color: greenText, marginRight: "8px"}}>{i + 1}.</span>{I(sec.h)}</h2>
                {sec.body.map((b, j) => b.list
                  ? <ul key={j} style={{...text, paddingLeft: "20px", display: "flex", flexDirection: "column", gap: "8px"}}>{b.list.map((li, k) => <li key={k}>{I(li)}</li>)}</ul>
                  : <p key={j} style={text}>{I(b.text)}</p>)}
              </section>
            ))}
            {privacy ? null : <section id="photos" style={{borderTop: "1px solid " + line, paddingTop: "24px", display: "flex", flexDirection: "column", gap: "12px"}}>
              <h2 style={h3}>{I(v.photos.title)}</h2>
              <p style={text}>{I(v.photos.note)}</p>
              <ul style={{...text, paddingLeft: "20px", display: "flex", flexDirection: "column", gap: "8px"}}>
                {credits.map((c) => <li key={c.file}><a href={"https://commons.wikimedia.org/wiki/File:" + c.file} target="_blank" rel="noopener" style={link}>{I(v.photos.places[c.place])}</a>{" – "}{c.by}{", "}<a href={`https://creativecommons.org/licenses/by-sa/${c.v}/`} target="_blank" rel="noopener" style={link}>CC BY-SA {c.v}</a></li>)}
              </ul>
            </section>}
          </div>
        </article>
      </section>
  );
}
