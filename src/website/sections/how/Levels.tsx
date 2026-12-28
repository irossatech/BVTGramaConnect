// How it works, first part: the five levels, one under the other, each with who is in charge and what they do. The bars
// get wider on the way down (one state, many panchayats). Nothing to tap: all of it is readable at once. CSS: public/assets/scenes.css, "Levels".
import { I } from "../../../shared/dc";
import type { View } from "../../Site";
import { sun, ui } from "../../ui/theme";
import { Icon } from "../../ui/parts";

const ICONS = ["account_balance", "badge", "groups", "location_on", "edit_square"] as const;

export default function Levels({ v }: { v: View }) {
  const { h2, body } = ui(v);
  return (
    <ol className="gc-levels">
      {v.levels.map((l, i) => (
        <li key={i} style={{"--i": i, "--k": l.color}}>
          <div>
            <span aria-hidden="true"><Icon name={ICONS[i]} size="30px" /></span>
            <h2 style={{...h2, color: "#fff"}}>{I(l.name)}</h2>
            <p style={{...body, color: sun, fontWeight: "700"}}>{I(l.role)}</p>
            <p style={{...body, color: "#fff"}}>{I(l.desc)}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
