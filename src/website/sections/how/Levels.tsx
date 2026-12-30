// How it works, first part: who does what. One row per role: who, for which area, and their work, one short line each.
// The work stands in the same order in every row (news, checking, the rest) with the same icon, so the rows compare at a
// glance. A line joins the five levels, State to Panchayat; the Distributor is in the village too but not a level, so the
// line stops before that row. Nothing to tap. CSS: public/assets/scenes.css, "Roles".
import { I } from "../../../shared/dc";
import type { View } from "../../Site";
import type { IconName } from "../../ui/icons";
import { ui } from "../../ui/theme";
import { Icon, IconDot } from "../../ui/parts";

/** Per row: the role's icon, then one per line of work. */
const ICONS: readonly (readonly [IconName, ...IconName[]])[] = [
  ["account_balance", "campaign", "fact_check", "add_home_work"],
  ["badge", "campaign", "fact_check", "person"],
  ["admin_panel_settings", "campaign", "fact_check", "person"],
  ["location_on", "campaign", "fact_check", "support_agent"],
  ["groups", "edit_square", "fact_check", "support_agent"],
  ["person", "inventory_2", "receipt_long"],
];

export default function Levels({ v }: { v: View }) {
  const { fs, h3, body } = ui(v);
  return (
    <ol className="gc-who">
      {v.levels.map((l, i) => (
        <li key={i} style={{"--i": i, "--k": l.color}}>
          <IconDot name={ICONS[i][0]} color={l.color} size="52px" />
          <div>
            <h2 style={{...h3, fontSize: fs.xl}}>{I(l.role)}</h2>
            <p style={{...body, color: l.color, fontWeight: "700"}}>{I(l.place)}</p>
          </div>
          <ul>
            {l.work.map((w, n) => <li key={n} style={body}><Icon name={ICONS[i][n + 1]} size="22px" /><span>{w}</span></li>)}
          </ul>
        </li>
      ))}
    </ol>
  );
}
