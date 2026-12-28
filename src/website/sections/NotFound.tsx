// 404 page: the address names no page. What happened in plain words and the way home on the left; on the right the site's
// main pages, each with a line on what it is for. No big "404": the number says nothing to village people.
import { I, list } from "../../shared/dc";
import type { View } from "../Site";
import { blue, headGap, line, sec, split, ui } from "../ui/theme";
import { arrow } from "../ui/parts";

export default function NotFound({ v }: { v: View }) {
  const { wrap, h1, h2, h3, lead, body, pillDark } = ui(v);
  return (
    <section style={{padding: sec + " 0"}}>
      <div style={{...wrap, ...split, rowGap: "48px", animation: "mk-fade .25s ease-out"}}>
        <div style={{display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "12px"}}>
          <h1 style={h1}>{I(v.t?.nfTitle)}</h1>
          <p style={lead}>{I(v.t?.nfBody)}</p>
          <a className="gc-pill" href={v.homeHref} onClick={v.homeLink} style={{...pillDark, marginTop: "12px"}}>{I(v.t?.nfHome)}</a>
        </div>
        <nav aria-labelledby="nf-or">
          <h2 id="nf-or" style={{...h2, marginBottom: headGap}}>{I(v.t?.nfOr)}</h2>
          <ul className="gc-nf" style={{listStyle: "none", margin: "0", padding: "0", borderBottom: "1px solid " + line}}>
            {list(v.nfLinks).map((x, i) => (
              <li key={i} style={{borderTop: "1px solid " + line}}>
                <a href={x.href} onClick={x.link} style={{display: "flex", alignItems: "center", gap: "16px", padding: "14px 0", color: blue, textDecoration: "none"}}>
                  <span style={{flex: "1"}}><b style={{...h3, display: "block", color: blue}}>{I(x.label)}</b><span style={body}>{I(x.desc)}</span></span>
                  <span style={{fontSize: "24px"}}>{arrow}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
