// Reports › Wallet, Referrals by area, Top referrers and Banners (BVTGC-243), in the same panels, tables and Export CSV
// buttons as the ones above them (screens/Reports.tsx). Values: logic/reportsMore.ts.
import React from "react";
import { I, css, list } from "../../shared/dc";
import type { View } from "../Console";
import { ExportCsv, Numbers, Pair, Panel, SegmentTabs } from "../ui/parts";

const th: React.CSSProperties = {padding: "8px 0 8px 16px", borderBottom: "1px solid #eef2f6", fontWeight: 600, textAlign: "right"};
const thL: React.CSSProperties = {...th, padding: "8px 0", textAlign: "left"};
const td: React.CSSProperties = {padding: "9px 0 9px 16px", borderBottom: "1px solid #f3f5f8", textAlign: "right", color: "#0A2550", fontVariantNumeric: "tabular-nums"};
const emptyCell: React.CSSProperties = {padding: "28px 8px", textAlign: "center", color: "#647182", fontSize: "13px", lineHeight: "1.5"};

export default function ReportsMore({ v }: { v: View }) {
  return (
    <>
      {v.rmWalletShow ? (
        <Panel title="Wallet" note="Citizen accounts, referrals and points in this period. No mobile numbers or emails." aside={v.rmCanExport.wallet ? <ExportCsv v={v} name="wallet" go={v.rmExportWallet} /> : null}>
          {v.rmWalletEmpty ? <div style={emptyCell}>{I(v.rmWalletEmpty)}</div> : (
            <div className="sa-cols" style={{display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: "0 44px", alignItems: "start"}}>
              <Numbers rows={list(v.rmWalletTiles)} />
              <Numbers rows={list(v.rmPoints)} />
            </div>
          )}
        </Panel>
      ) : null}
      <Pair>
        {v.rmAreasShow ? (
          <Panel title="Referrals by area" note="Where the new citizens live, by district with their mandals below." aside={v.rmCanExport.areas ? <ExportCsv v={v} name="referrals-by-area" go={v.rmExportAreas} /> : null}>
            <div className="sa-scrolly sa-fit" style={{maxHeight: "420px", overflowY: "auto"}}>
              <table className="sa-tight" style={{width: "100%", fontSize: "13px"}}>
                <thead>
                  <tr style={{color: "#647182", fontSize: "12px", position: "sticky", top: "0", background: "#fff", zIndex: "1"}}>
                    <th style={thL}>Area</th><th style={th}>Referrals</th><th style={th}>New accounts</th><th style={th}>Points</th>
                  </tr>
                </thead>
                <tbody>
                  {v.rmAreasEmpty ? <tr><td colSpan={4} style={emptyCell}>{I(v.rmAreasEmpty)}</td></tr> : list(v.rmAreas).map((r, i) => (
                    <tr key={i}>
                      <td style={css(`padding:9px 0;border-bottom:1px solid #f3f5f8;color:#0A2550;font-weight: ${r.weight};padding-left: ${r.indent}`)}>{I(r.name)}</td>
                      <td style={td}>{I(r.refs)}</td><td style={td}>{I(r.accounts)}</td><td style={td}>{I(r.points)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        ) : null}
        {v.rmTopShow ? (
          <Panel title="Top referrers" note="The 10 who brought in the most confirmed referrals." aside={v.rmCanExport.top ? <ExportCsv v={v} name="top-referrers" go={v.rmExportTop} /> : null}>
            <SegmentTabs label="Top referrers" items={v.rmTopTabs} />
            <div className="sa-fit">
            <table className="sa-tight" style={{width: "100%", fontSize: "13px"}}>
              <thead>
                <tr style={{color: "#647182", fontSize: "12px"}}>
                  <th style={thL}>Name</th><th style={{...thL, paddingLeft: "16px"}}>Code</th><th style={th}>Referrals</th><th style={th}>Points</th>
                </tr>
              </thead>
              <tbody>
                {v.rmTopEmpty ? <tr><td colSpan={4} style={emptyCell}>{I(v.rmTopEmpty)}</td></tr> : list(v.rmTop).map((r, i) => (
                  <tr key={i}>
                    <td style={{padding: "9px 0", borderBottom: "1px solid #f3f5f8"}}>
                      <span style={{display: "block", fontWeight: 700, color: "#0A2550"}}>{I(r.rank)}{". "}{I(r.name)}</span>
                      <span style={{display: "block", fontSize: "12px", color: "#647182"}}>{I(r.who)}</span>
                    </td>
                    <td style={{...td, textAlign: "left", fontFamily: "'Rubik',sans-serif", letterSpacing: ".04em"}}>{I(r.code)}</td>
                    <td style={td}>{I(r.refs)}</td><td style={td}>{I(r.points)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </Panel>
        ) : null}
      </Pair>
      {v.rmBannersShow ? (
        <Panel title="Banners" note="Who saw each banner in this period, most views first." aside={v.rmCanExport.banners ? <ExportCsv v={v} name="banners" go={v.rmExportBanners} /> : null}>
          <div className="sa-fit">
          <table className="sa-tight" style={{width: "100%", fontSize: "13px"}}>
            <thead>
              <tr style={{color: "#647182", fontSize: "12px"}}>
                <th style={thL}>Banner</th><th style={th}>Views</th><th style={th}>By citizens</th><th style={th}>By officials</th><th style={th}>Link taps</th>
              </tr>
            </thead>
            <tbody>
              {v.rmBannersEmpty ? <tr><td colSpan={5} style={emptyCell}>{I(v.rmBannersEmpty)}</td></tr> : list(v.rmBanners).map((b, i) => (
                <tr key={i}>
                  <td style={{padding: "9px 0", borderBottom: "1px solid #f3f5f8"}}>
                    <span style={{display: "block", fontWeight: 700, color: "#0A2550"}}>{I(b.title)}</span>
                    <span style={{display: "block", fontSize: "12px", color: "#647182"}}>{I(b.where)}</span>
                  </td>
                  <td style={{...td, fontWeight: 700}}>{I(b.views)}</td><td style={td}>{I(b.citizens)}</td><td style={td}>{I(b.officials)}</td><td style={td}>{I(b.taps)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </Panel>
      ) : null}
    </>
  );
}
