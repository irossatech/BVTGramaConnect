// Reports › Wallet, Referrals by area, Top referrers and Banners (BVTGC-243). Cards, tables and Export CSV buttons in
// the same inline styles as the cards above them (screens/Reports.tsx). Values: logic/reportsMore.ts.
import React from "react";
import { I, css, list } from "../../shared/dc";
import type { View } from "../Console";
import { SegmentTabs } from "../ui/parts";

const card: React.CSSProperties = {background: "#fff", border: "1px solid #eef2f6", borderRadius: "14px", padding: "20px 22px", display: "flex", flexDirection: "column", gap: "12px"};
const th: React.CSSProperties = {padding: "8px 0 8px 16px", borderBottom: "1px solid #eef2f6", fontWeight: 600, textAlign: "right"};
const thL: React.CSSProperties = {...th, padding: "8px 0", textAlign: "left"};
const td: React.CSSProperties = {padding: "9px 0 9px 16px", borderBottom: "1px solid #f3f5f8", textAlign: "right", color: "#0A2550", fontVariantNumeric: "tabular-nums"};
const emptyCell: React.CSSProperties = {padding: "28px 8px", textAlign: "center", color: "#647182", fontSize: "13px", lineHeight: "1.5"};

function Head({ title, sub, onExport, name, v, can }: { title: string; sub: string; onExport: () => void; name: string; v: View; can: boolean }) {
  return (
    <div style={{display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px"}}>
      <span style={{display: "flex", flexDirection: "column", gap: "4px"}}>
        <span style={{fontFamily: "'Rubik',sans-serif", fontSize: "16px", fontWeight: "700", color: "#0A2550"}}>{title}</span>
        <span style={{fontSize: "12px", color: "#647182", lineHeight: "1.5"}}>{sub}</span>
      </span>
      {can ? <button onClick={onExport} disabled={!!v.exporting} aria-busy={v.exporting === name} style={{height: "32px", padding: "0 12px", border: "1px solid #cfd8e3", borderRadius: "999px", background: "#fff", color: "#0D3B7A", fontWeight: "700", cursor: v.exporting ? "not-allowed" : "pointer", opacity: v.exporting ? ".6" : "1", fontSize: "12px", flexShrink: "0", whiteSpace: "nowrap"}}>{v.exporting === name ? "Exporting…" : "Export CSV"}</button> : null}
    </div>
  );
}

export default function ReportsMore({ v }: { v: View }) {
  return (
    <>
      {v.rmWalletShow ? (
        <div style={card}>
          <Head v={v} title="Wallet" sub="Citizen accounts, referrals and points in this period. No mobile numbers or emails." name="wallet" onExport={v.rmExportWallet} can={v.rmCanExport.wallet} />
          {v.rmWalletEmpty ? <div style={emptyCell}>{I(v.rmWalletEmpty)}</div> : (
            <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", alignItems: "start"}}>
              <div style={{display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "10px"}}>
                {list(v.rmWalletTiles).map((t, i) => (
                  <div key={i} style={{background: "#f7f9fb", borderRadius: "12px", padding: "12px 14px", display: "flex", flexDirection: "column", gap: "6px"}}>
                    <span style={css(`font-family:'Rubik',sans-serif;font-size:22px;font-weight:700;line-height:1;color: ${t.color}`)}>{I(t.value)}</span>
                    <span style={{fontSize: "12px", color: "#647182", lineHeight: "1.4"}}>{I(t.label)}</span>
                  </div>
                ))}
              </div>
              <div>
                {list(v.rmPoints).map((p, i) => (
                  <div key={i} style={{display: "flex", justifyContent: "space-between", gap: "12px", padding: "9px 0", borderBottom: "1px solid #f3f5f8", fontSize: "13px"}}>
                    <span style={{color: "#3b4a5c"}}>{I(p.label)}</span>
                    <span style={css(`font-weight:700;font-variant-numeric:tabular-nums;color: ${p.color}`)}>{I(p.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : null}
      <div className="sa-cols" style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", alignItems: "start"}}>
        {v.rmAreasShow ? (
          <div style={card}>
            <Head v={v} title="Referrals by area" sub="Where the new citizens live, by district with their mandals below." name="referrals-by-area" onExport={v.rmExportAreas} can={v.rmCanExport.areas} />
            <div className="sa-scrolly" style={{maxHeight: "420px", overflowY: "auto", margin: "0 -4px", padding: "0 4px"}}>
              <table style={{width: "100%", fontSize: "13px"}}>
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
          </div>
        ) : null}
        {v.rmTopShow ? (
          <div style={card}>
            <Head v={v} title="Top referrers" sub="The 10 who brought in the most confirmed referrals." name="top-referrers" onExport={v.rmExportTop} can={v.rmCanExport.top} />
            <SegmentTabs label="Top referrers" items={v.rmTopTabs} />
            <table style={{width: "100%", fontSize: "13px"}}>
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
        ) : null}
      </div>
      {v.rmBannersShow ? (
        <div style={card}>
          <Head v={v} title="Banners" sub="Who saw each banner in this period, most views first." name="banners" onExport={v.rmExportBanners} can={v.rmCanExport.banners} />
          <table style={{width: "100%", fontSize: "13px"}}>
            <thead>
              <tr style={{color: "#647182", fontSize: "12px"}}>
                <th style={thL}>Banner</th><th style={th}>Views</th><th style={th}>By citizens</th><th style={th}>By officials</th>
              </tr>
            </thead>
            <tbody>
              {v.rmBannersEmpty ? <tr><td colSpan={4} style={emptyCell}>{I(v.rmBannersEmpty)}</td></tr> : list(v.rmBanners).map((b, i) => (
                <tr key={i}>
                  <td style={{padding: "9px 0", borderBottom: "1px solid #f3f5f8"}}>
                    <span style={{display: "block", fontWeight: 700, color: "#0A2550"}}>{I(b.title)}</span>
                    <span style={{display: "block", fontSize: "12px", color: "#647182"}}>{I(b.where)}</span>
                  </td>
                  <td style={{...td, fontWeight: 700}}>{I(b.views)}</td><td style={td}>{I(b.citizens)}</td><td style={td}>{I(b.officials)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </>
  );
}
