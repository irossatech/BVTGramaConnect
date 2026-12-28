// Home, the story's third part: what reaches your phone, as four photo prints hung over the evening sky, one real village
// photo per kind of news. They swing a little as the page scrolls them in (CSS, public/assets/scenes.css, "The story").
// On phones they lie one under the other, the photo beside its text. The whole part opens from a card to the full width
// as it comes in.
import { I } from "../../../shared/dc";
import type { View } from "../../Site";
import { CAT, ink, sec, ui } from "../../ui/theme";
import { IconDot, Mark, Village } from "../../ui/parts";

const PRINTS = ["kesarapalle", "yalamanchili", "bhatlamaguturu", "palle-velugu"] as const;

export default function Evening({ v }: { v: View }) {
  const { wrap, h2, h3, lead, body } = ui(v);
  return (
    <div style={{background: "#fff"}}>{/* what shows beside it while it is still a card */}
    <section className="gc-evening gc-dark" style={{background: ink, padding: sec + " 0"}}>
      <div className="gc-evening-sky"><Village name="eluru-evening" w={1280} h={827} /></div>
      <div style={{...wrap, position: "relative"}}>
        <Mark text={v.story.marks[2]} />
        <h2 style={{...h2, color: "#fff"}}>{I(v.story.houses)}</h2>
        <p style={{...lead, color: "#fff", marginTop: "8px"}}>{I(v.t?.servicesSub)}</p>
        <ul>
          {v.features.map((f, i) => (
            <li key={f.cat} style={{"--i": i}}>
              <div><Village name={PRINTS[i]} w={440} h={360} /><IconDot name={CAT[f.cat].icon} color={CAT[f.cat].color} size="44px" /></div>
              <div>
                <h3 style={h3}>{I(f.title)}</h3>
                <p style={body}>{I(f.desc)}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
    </div>
  );
}
