// Reports: the period, the posts' four numbers in one strip, then plain lists and tables, each with its Export CSV.
import React from "react";
import { I, css, list } from "../../shared/dc";
import type { View } from "../Console";
import { ExportCsv, Pair, Panel, SegmentTabs } from "../ui/parts";
import ReportsMore from "./ReportsMore";

/** A count grouped the Indian way (1,23,456), as the other reports; anything else as it is. */
const N = (x: unknown): React.ReactNode => typeof x === "number" ? x.toLocaleString("en-IN") : I(x as React.ReactNode);
const LINE = "#eef2f6";
/** The hairlines stay with a table that scrolls inside its panel; its header stays put. */
const headRow = {color: "#647182", fontSize: "12px", textAlign: "left", position: "sticky", top: "0", background: "#fff", zIndex: "1"} as const;
const th = {padding: "8px 0", borderBottom: "1px solid " + LINE, fontWeight: "600"} as const;
const thR = {...th, paddingLeft: "16px", textAlign: "right"} as const;
const td = {padding: "10px 0", borderBottom: "1px solid #f3f5f8"} as const;
/** A number cell: its colour when there is something to count, grey for nothing. */
const cell = (n: unknown, color = "#0A2550") => ({...td, paddingLeft: "16px", textAlign: "right", color: Number(n) ? color : "#6b7785", fontVariantNumeric: "tabular-nums"}) as const;
const emptyCell = {padding: "28px 8px", textAlign: "center", color: "#647182", fontSize: "13px", lineHeight: "1.5"} as const;
/** A row that opens the posts or the admin, by click or keyboard. */
const opens = (go: (() => void) | null | undefined, label: string) => go ? {onClick: go, tabIndex: 0, "aria-label": label, style: {cursor: "pointer"}, onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } }} : {};

export default function Reports({ v }: { v: View }) {
  return (
    <>
      {v.repFailed ? <div role="alert" style={{display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap", padding: "12px 16px", borderRadius: "12px", background: "#fde8e6", color: "#b3261e", fontSize: "13px", fontWeight: 600}}><span style={{flex: "1 1 200px"}}>Could not load. Check the connection and try again.</span><button type="button" onClick={v.repRetry} style={{border: "0", borderRadius: "8px", padding: "8px 16px", background: "#b3261e", color: "#fff", fontSize: "13px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit"}}>Retry</button></div> : null}
      <div style={{display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap"}}><SegmentTabs label="Report period" items={v.repPeriods} /><p style={{margin: "0", fontSize: "13px", color: "#3b4a5c", lineHeight: "1.5"}}>{"All numbers cover the last "}{I(v.repDays)}{" days. Export CSV downloads the same period for Excel."}</p></div>
      {/* The posts' four numbers, one strip with hairlines between them, as on the Dashboard. */}
      <div className="sa-kpis" style={{display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: "1px", background: LINE, border: "1px solid " + LINE, borderRadius: "14px", overflow: "hidden"}}>
        {list(v.repSummary).map((k) => (
          <div key={k.label} style={{background: "#fff", padding: "18px 20px", display: "flex", flexDirection: "column", gap: "8px"}}>
            <span style={{fontSize: "13px", color: "#3b4a5c", fontWeight: "600"}}>{I(k.label)}</span>
            <span style={css(`font-family:'Rubik',sans-serif;font-size:28px;font-weight:700;line-height:1;font-variant-numeric:tabular-nums;color: ${k.color}`)}>{N(k.value)}</span>
            <span style={{fontSize: "12px", color: "#647182", lineHeight: "1.4"}}>{I(k.sub)}</span>
          </div>
        ))}
      </div>
      <Pair>
        <Panel title="Posts by area" note="Busiest districts first, with their mandals below. A post for several areas counts in each." aside={<ExportCsv v={v} name="posts-by-area" go={v.exportByArea} />}>
          {/* 26 districts and their mandals: the list scrolls inside the panel. */}
          <div className="sa-scrolly sa-fit" style={{maxHeight: "420px", overflowY: "auto"}}>
            <table className="sa-tight" style={{width: "100%", fontSize: "13px"}}>
              <thead>
                <tr style={headRow}><th style={th}>Area</th><th style={thR}>Total</th><th style={thR}>Published</th><th style={thR}>Pending</th><th style={thR}>Rejected</th></tr>
              </thead>
              <tbody>
                {v.byAreaEmpty ? <tr><td colSpan={5} style={emptyCell}>{I(v.byAreaEmpty)}</td></tr> : list(v.byArea).map((r, i) => (
                  <tr key={i} {...opens(r.go, "Open the posts of " + r.name)}>
                    <td style={{...td, fontWeight: r.weight, color: "#0A2550", paddingLeft: r.indent, whiteSpace: "normal"}}>{I(r.name)}{r.go ? <span aria-hidden="true" style={{marginLeft: "6px", color: "#647182"}}>›</span> : null}</td>
                    <td style={cell(r.total)}>{N(r.total)}</td>
                    <td style={cell(r.pub, "#1d7a33")}>{N(r.pub)}</td>
                    <td style={cell(r.pend, "#b35a0e")}>{N(r.pend)}</td>
                    <td style={cell(r.rej, "#3b4a5c")}>{N(r.rej)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="How fast posts are reviewed" note="Average hours from a post being sent in to a decision." aside={<ExportCsv v={v} name="review-time" go={v.exportReviewTime} />}>
          {v.reviewLoading ? <div style={emptyCell}>{I(v.reviewWaiting)}</div> : null}
          {list(v.reviewTime).map((r, i) => (
            <div key={i} style={{display: "flex", flexDirection: "column", gap: "8px", padding: "8px 0"}}>
              <div style={{display: "flex", justifyContent: "space-between", gap: "12px", fontSize: "13px"}}>
                <span style={{fontWeight: "700", color: "#0A2550"}}>{I(r.level)}</span>
                <span style={{color: r.slow ? "#b3261e" : "#3b4a5c", fontWeight: r.slow ? "700" : "400", textAlign: "right"}}>{I(r.text)}{r.slow ? " · too slow" : null}</span>
              </div>
              <div style={{height: "8px", borderRadius: "4px", background: LINE, overflow: "hidden"}}><div style={css(`height:100%;border-radius:4px;background: ${r.color};width: ${r.w}`)} /></div>
            </div>
          ))}
          <div style={{fontSize: "12px", color: "#647182", lineHeight: "1.5", marginTop: "auto", paddingTop: "10px", borderTop: "1px solid " + LINE}}>{"A full bar means "}{I(v.repLimitH)}{" h, the review time limit. Posts waiting longer are escalated to the next level. Change it in Settings."}</div>
        </Panel>
      </Pair>
      <Panel title="Admin activity" note="The 20 admins who reviewed the most posts; red is slower than the review time limit. Open a row for the admin. Export CSV for every admin." aside={<ExportCsv v={v} name="admin-activity" go={v.exportActivity} />}>
        <div className="sa-scrolly" style={{maxHeight: "420px", overflowY: "auto"}}>
          <table className="sa-stack sa-in" style={{width: "100%", fontSize: "13px"}}>
            <thead>
              <tr style={headRow}>
                <th style={th}>Admin</th><th style={{...th, paddingLeft: "16px"}}>Role · Area</th>
                <th style={thR}>Reviewed</th><th style={thR}>Published</th><th style={thR} title="Sent back to the author to fix">Recheck</th><th style={thR}>Discarded</th>
                <th style={thR}>Avg review time</th><th style={{...th, paddingLeft: "24px"}}>Last signed in</th>
              </tr>
            </thead>
            <tbody>
              {v.activityEmpty ? <tr><td colSpan={8} style={emptyCell}>{I(v.activityEmpty)}</td></tr> : null}
              {list(v.adminActivity).map((r, i) => (
                <tr key={i} {...opens(r.go, "Open " + r.name)}>
                  <td className="sa-main" style={{...td, fontWeight: "700", color: "#0A2550"}}>{I(r.name)}</td>
                  <td className="sa-main" style={{...td, paddingLeft: "16px", color: "#3b4a5c"}}>{I(r.role)}{" · "}{I(r.area)}</td>
                  <td data-l="Reviewed" style={cell(r.reviewed)}>{N(r.reviewed)}</td>
                  <td data-l="Published" style={cell(r.pub, "#1d7a33")}>{N(r.pub)}</td>
                  <td data-l="Recheck" style={cell(r.re, "#8f4bb4")}>{N(r.re)}</td>
                  <td data-l="Discarded" style={cell(r.dis, "#3b4a5c")}>{N(r.dis)}</td>
                  <td data-l="Avg time" title={r.slow ? "Slower than the review time limit" : undefined} style={{...td, paddingLeft: "16px", textAlign: "right", fontVariantNumeric: "tabular-nums", color: r.slow ? "#b3261e" : r.avg === "—" ? "#6b7785" : "#0A2550", fontWeight: r.slow ? "700" : "400"}}>{I(r.avg)}</td>
                  <td data-l="Signed in" style={{...td, paddingLeft: "24px", color: "#647182", whiteSpace: "nowrap"}}>{I(r.last)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <ReportsMore v={v} />
    </>
  );
}
