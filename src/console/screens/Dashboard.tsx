// Dashboard (28 Dec 2026 layout): the five numbers in one strip, the invite row (owner: right under them), then what
// waits on someone (needs attention, posts waiting by district), then what happened (posts per day, recent activity),
// then coverage and the citizens' week.
import { I, css, list, val } from "../../shared/dc";
import type { View } from "../Console";
import { Chevron, Numbers, Pair, Panel, PanelLink } from "../ui/parts";

const NAVY = "#0A2550";
const QUIET = "#647182";
const LINE = "#eef2f6";
const RUBIK = "'Rubik',sans-serif";
const quiet = {fontSize: "12px", color: QUIET, lineHeight: "1.4"} as const;
const waitText = {padding: "28px 8px", textAlign: "center", color: QUIET, fontSize: "13px", lineHeight: "1.5"} as const;
const number = {fontFamily: RUBIK, fontWeight: "700", fontVariantNumeric: "tabular-nums"} as const;
const th = {padding: "8px 0", fontWeight: "600", borderBottom: "1px solid " + LINE} as const;
const td = {padding: "11px 0", borderBottom: "1px solid #f3f5f8"} as const;

const Key = ({color, label, n}: {color: string; label: string; n?: number | string}) => (
  <span style={{display: "flex", alignItems: "center", gap: "6px"}}><span aria-hidden="true" style={{width: "10px", height: "10px", borderRadius: "2px", background: color}} />{label}{n !== undefined ? <b style={{...number, color: NAVY}}>{n}</b> : null}</span>
);

export default function Dashboard({ v }: { v: View }) {
  return (
    <>
      {v.dashFailed ? <div role="alert" style={{display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap", padding: "12px 16px", borderRadius: "12px", background: "#fde8e6", color: "#b3261e", fontSize: "13px", fontWeight: 600}}><span style={{flex: "1 1 200px"}}>Could not load. Check the connection and try again.</span><button type="button" onClick={v.dashRetry} style={{border: "0", borderRadius: "8px", padding: "8px 16px", background: "#b3261e", color: "#fff", fontSize: "13px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit"}}>Retry</button></div> : null}
      {/* The five numbers, one strip with hairlines between them; each opens its list. */}
      <div className="sa-kpis" style={{display: "grid", gridTemplateColumns: "repeat(5,minmax(0,1fr))", gap: "1px", background: LINE, border: "1px solid " + LINE, borderRadius: "14px", overflow: "hidden"}}>
        {list(v.kpis).map((k) => (
          <button key={k.label} className="sa-dash-open" onClick={k.go} aria-label={k.aria} style={{textAlign: "left", background: "#fff", border: "0", padding: "18px 20px", cursor: "pointer", display: "flex", flexDirection: "column", gap: "8px", fontFamily: "inherit"}}>
            <span style={{flex: "1", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "6px", fontSize: "13px", color: "#3b4a5c", fontWeight: "600"}}>{I(k.label)}<Chevron /></span>
            {/* The spaces keep the card's words apart for assistive tech ("Active officials 12 Can sign in", not
                "officials12Can"); a flex column does not draw them (WCAG 2.5.3, axe label-content-name-mismatch). */}
            {" "}<span style={{...number, fontSize: "28px", lineHeight: "1", color: k.color}}>{I(k.value)}</span>
            {" "}<span style={quiet}>{I(k.sub)}</span>
          </button>
        ))}
      </div>
      {/* The Super Admin's own wallet (official wallet), as on the app's Dashboard: invite citizens, then My wallet. */}
      {v.hasMyWallet ? <Panel title="Invite citizens, earn points" note={v.dashInviteSub} aside={<button type="button" onClick={v.menuMyWallet} style={{alignSelf: "center", height: "38px", border: "0", borderRadius: "10px", padding: "0 16px", background: "#1F8A3B", color: "#fff", fontSize: "13px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit"}}>Invite citizens</button>}>{null}</Panel> : null}
      <Pair>
        {/* Needs attention: lists waiting on someone, each opening already filtered; 0 reads as done, in grey. */}
        {list(v.attention).length ? <Panel title="Needs attention">
          <div style={{display: "flex", flexDirection: "column", margin: "-4px -10px -8px"}}>
            {list(v.attention).map((a) => (
              <button key={a.key} className="sa-dash-open" onClick={a.go} aria-label={a.aria} style={{display: "flex", alignItems: "center", gap: "14px", textAlign: "left", background: "#fff", border: "0", borderRadius: "10px", padding: "11px 10px", cursor: "pointer", fontFamily: "inherit"}}>
                <span style={{...number, fontSize: "20px", lineHeight: "1", minWidth: "44px", color: a.on ? "#b35a0e" : "#6b7785"}}>{I(a.value)}</span>
                {" "}<span style={{flex: "1", minWidth: "0", display: "flex", flexDirection: "column", gap: "2px"}}>
                  <span style={{fontSize: "13.5px", fontWeight: "700", color: a.on ? NAVY : "#3b4a5c"}}>{I(a.label)}</span>
                  {" "}<span style={quiet}>{I(a.sub)}</span>
                </span>
                <Chevron />
              </button>
            ))}
          </div>
        </Panel> : null}
        <Panel title="Waiting for review, by district">
          <label style={{position: "relative", display: "block"}}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={QUIET} strokeWidth="2" strokeLinecap="round" aria-hidden="true" style={{position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)"}}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
            <input type="search" value={val(v.distQ, "")} onChange={v.onDistQ} placeholder="Search district" aria-label="Search district" style={{width: "100%", boxSizing: "border-box", height: "38px", padding: "0 12px 0 34px", border: "1px solid #cfd8e3", borderRadius: "10px", background: "#fff", fontSize: "13px"}} />
          </label>
          {/* Fills the panel down to its neighbour's height and scrolls; on phones it keeps a usable minimum. */}
          <div className="sa-scrolly sa-fit" style={{flex: "1 1 0", minHeight: "230px", overflowY: "auto"}}>
          <table style={{width: "100%", fontSize: "13px"}}>
            <thead>
              <tr style={{color: QUIET, textAlign: "left", fontSize: "12px", position: "sticky", top: "0", background: "#fff", zIndex: "1"}}>
                <th style={th}>District</th>
                <th style={{...th, paddingLeft: "16px", textAlign: "right"}}>Pending</th>
                <th style={{...th, paddingLeft: "16px", textAlign: "right"}} title={"Hours the oldest post has waited. Over " + v.limitH + " h is overdue."}>Oldest wait</th>
              </tr>
            </thead>
            <tbody>
              {!list(v.pendingByDistrict).length ? <tr><td colSpan={3} style={waitText}>{I(v.distEmptyText)}</td></tr> : null}
              {list(v.pendingByDistrict).map((r) => (
                <tr key={r.name}>
                  <td style={{...td, whiteSpace: "normal"}}>
                    <button onClick={r.go} title={"Review the posts from " + r.name} style={{background: "none", border: "0", padding: "0", color: "#0D3B7A", fontWeight: "700", cursor: "pointer", fontSize: "13px", textAlign: "left"}}>{I(r.name)}</button>
                    {r.te ? <>{" "}<span lang="te" style={{...quiet, whiteSpace: "nowrap"}}>{I(r.te)}</span></> : null}
                  </td>
                  <td style={{...td, ...number, paddingLeft: "16px", textAlign: "right", color: r.count ? NAVY : QUIET}}>{I(r.count)}</td>
                  <td style={{...td, paddingLeft: "16px", textAlign: "right", color: r.overdue ? "#b3261e" : QUIET, fontWeight: r.overdue ? "700" : "400", whiteSpace: "nowrap"}}>{I(r.oldest)}{r.overdue ? " · overdue" : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </Panel>
      </Pair>
      <Pair>
        <Panel title="Posts per day" note="Last 14 days" aside={<span style={{display: "flex", gap: "16px", fontSize: "12px", color: "#3b4a5c"}}><Key color="#0D3B7A" label="Sent in" n={v.chartSent} /><Key color="#6cc04a" label="Published" n={v.chartPublished} /></span>}>
          <div className="sa-chart" style={{position: "relative", display: "flex", alignItems: "flex-end", gap: "10px", flex: "1 1 auto", height: "200px", marginTop: "14px", borderBottom: "1px solid #cfd8e3"}}>
            {v.chartEmpty || v.chartLoading ? <div style={{position: "absolute", inset: "0", display: "flex", alignItems: "center", justifyContent: "center", color: QUIET, fontSize: "13px"}}>{v.chartLoading ? I(v.chartWaiting) : "No posts in the last 14 days."}</div>
              // The busiest day's number on its line, so the bars can be read.
              : <span aria-hidden="true" style={{...quiet, position: "absolute", top: "0", left: "0", right: "0", borderTop: "1px dashed #dfe5ec", fontSize: "11px", lineHeight: "1"}}><span style={{position: "absolute", left: "0", bottom: "4px"}}>{v.chartMax}</span></span>}
            {list(v.chart).map((c, i) => (
              <div key={i} title={c.tip} style={{position: "relative", flex: "1", display: "flex", alignItems: "flex-end", justifyContent: "center", gap: "2px", height: "100%"}}>
                <div style={css(`flex:1;max-width:12px;background:#0D3B7A;border-radius:3px 3px 0 0;height: ${c.h1}`)} />
                <div style={css(`flex:1;max-width:12px;background:#6cc04a;border-radius:3px 3px 0 0;height: ${c.h2}`)} />
              </div>
            ))}
          </div>
          <div className="sa-chart sa-chart-days" style={{display: "flex", gap: "10px", marginTop: "-4px"}}>
            {list(v.chart).map((c, i) => (
              <div key={i} style={{flex: "1", minWidth: "0", display: "flex", justifyContent: "center", fontSize: "11px", color: QUIET, whiteSpace: "nowrap"}}>{I(c.day)}</div>
            ))}
          </div>
        </Panel>
        <Panel title="Recent activity" aside={<PanelLink go={v.goAudit}>See all</PanelLink>}>
          {v.recentEmptyText ? <div style={waitText}>{I(v.recentEmptyText)}</div> : null}
          <div style={{display: "flex", flexDirection: "column", margin: "-4px 0 -8px"}}>
            {list(v.recent).map((a, i) => (
              <div key={i} style={{display: "flex", gap: "12px", alignItems: "flex-start", padding: "9px 0", borderTop: i ? "1px solid #f3f5f8" : "0"}}>
                <span aria-hidden="true" style={css(`width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-family:${RUBIK};font-size:12px;flex-shrink:0;background: ${a.bg}`)}>{I(a.initial)}</span>
                <span style={{flex: "1", minWidth: "0", display: "flex", flexDirection: "column", gap: "2px"}}>
                  <span style={{fontSize: "13px", lineHeight: "1.4", color: "#3b4a5c", overflowWrap: "anywhere"}}><b style={{color: NAVY}}>{I(a.user)}</b> {I(a.action)} <b style={{fontWeight: "600", color: NAVY}}>{I(a.target)}</b></span>
                  <span style={quiet}>{I(a.role)}{a.where ? " · " + a.where : ""}</span>
                </span>
                <span title={a.at} style={{...quiet, whiteSpace: "nowrap", lineHeight: "18px"}}>{I(a.ago)}</span>
              </div>
            ))}
          </div>
        </Panel>
      </Pair>
      <Pair>
        {/* Coverage: from the dashboard call. */}
        <Panel title="Coverage" note="Where Grama Connect runs today">
          {v.coverageWaiting ? <div style={waitText}>{I(v.coverageWaiting)}</div> : <Numbers rows={list(v.coverage)} />}
        </Panel>
        {/* Citizens this week: Reports' wallet numbers for the last 7 days; hidden when Reports or the wallet is off. */}
        {list(v.citizenWeek).length ? <Panel title="Citizens this week" note="Wallets and referrals in the last 7 days" aside={<PanelLink go={v.openReports}>Open Reports</PanelLink>}>
          <Numbers rows={list(v.citizenWeek)} />
        </Panel> : null}
      </Pair>
    </>
  );
}
