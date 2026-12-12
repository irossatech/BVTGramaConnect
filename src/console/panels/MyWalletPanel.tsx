// My wallet (profile menu, official wallet): the signed-in Super Admin's own referral code, invite link and points,
// like "Invite friends" in the citizens' app. Built from the wallet account panel (CitizenAccountPanel.tsx).
import React from "react";
import { I, css, list } from "../../shared/dc";
import type { View } from "../Console";

const field = {fontSize: "12px", fontWeight: "600", color: "#647182"} as const;
const value = {fontSize: "14px", fontWeight: "600", color: "#17212e", lineHeight: "1.35"} as const;
const heading = {fontFamily: "'Rubik',sans-serif", fontSize: "15px", fontWeight: "700", color: "#0A2550"} as const;
const stat = {flex: "1", border: "1px solid #eef2f6", borderRadius: "12px", padding: "10px 12px", display: "flex", flexDirection: "column", gap: "2px"} as const;
const statN = {fontFamily: "'Rubik',sans-serif", fontSize: "24px", fontWeight: "700", color: "#0A2550"} as const;
const row = {display: "flex", alignItems: "center", gap: "10px", padding: "10px 14px"} as const;
const copyBtn = {height: "34px", padding: "0 14px", border: "1px solid #cfd8e3", borderRadius: "999px", background: "#fff", color: "#0D3B7A", fontWeight: "700", cursor: "pointer", fontSize: "13px", flexShrink: "0"} as const;

export default function MyWalletPanel({ v }: { v: View }) {
  return (
    <>
      <div onClick={v.closeMyWa} aria-hidden="true" style={{position: "fixed", inset: "0", background: "rgba(10,37,80,.35)", zIndex: "50"}} />
      <div role="dialog" aria-modal="true" aria-label="My wallet" style={{position: "fixed", top: "0", right: "0", bottom: "0", width: "min(480px, 100vw)", background: "#fff", boxShadow: "-10px 0 40px rgba(0,64,126,.2)", zIndex: "51", display: "flex", flexDirection: "column", animation: "sa-slide .2s ease-out"}}>
        <div style={{display: "flex", alignItems: "center", gap: "12px", padding: "18px 24px", borderBottom: "1px solid #eef2f6"}}>
          <div style={{flex: "1", minWidth: "0"}}>
            <div style={{fontFamily: "'Rubik',sans-serif", fontSize: "17px", fontWeight: "700", color: "#0A2550"}}>My wallet</div>
            <div style={{fontSize: "12px", color: "#647182"}}>{I(v.myWaReward)}</div>
          </div>
          <button onClick={v.closeMyWa} aria-label="Close" style={{width: "36px", height: "36px", border: "0", borderRadius: "50%", background: "#f7f9fb", cursor: "pointer", color: "#3b4a5c", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: "0"}}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
          </button>
        </div>
        <div style={{flex: "1", overflow: "auto", padding: "20px 24px", display: "flex", flexDirection: "column", gap: "12px"}}>
          {v.myWaWaits ? (
            <div role="status" style={{padding: "14px 16px", borderRadius: "12px", background: "#FDF0E4", color: "#9a4a0c", fontSize: "13.5px", fontWeight: "600", lineHeight: "1.5"}}>
              Open the Grama Connect app on your Android phone once, logged in as you. Your wallet and referral code open then: the app records the phone, so nobody can invite themselves.
            </div>
          ) : <>
          <span style={heading}>Invite citizens</span>
          <div style={{border: "1px solid #eef2f6", borderRadius: "14px", overflow: "hidden", flexShrink: "0"}}>
            <div style={row}>
              <span style={{flex: "1", minWidth: "0", display: "flex", flexDirection: "column", gap: "2px"}}><span style={field}>Your referral code</span><span style={{...value, fontSize: "18px", letterSpacing: ".08em"}}>{I(v.myWaCode)}</span></span>
              <button onClick={v.myWaCopyCode} style={copyBtn}>Copy</button>
            </div>
            <div style={{...row, borderTop: "1px solid #f3f5f8"}}>
              <span style={{flex: "1", minWidth: "0", display: "flex", flexDirection: "column", gap: "2px"}}><span style={field}>Invite link</span><span style={{...value, overflowWrap: "anywhere"}}>{I(v.myWaUrl)}</span></span>
              <button onClick={v.myWaCopyUrl} style={copyBtn}>Copy link</button>
            </div>
          </div>
          <div style={{fontSize: "12px", color: "#647182", lineHeight: "1.45"}}>Share the link on WhatsApp or anywhere. A citizen who opens it sees your code beside the app download, to type in when they open a wallet account.</div>
          <div style={{display: "flex", gap: "10px", flexShrink: "0", marginTop: "6px"}}>
            <div style={stat}><span style={field}>Confirmed</span><span style={statN}>{I(v.myWaConfirmed)}</span></div>
            <div style={stat}><span style={field}>On hold</span><span style={{...statN, color: "#b35a0e"}}>{I(v.myWaHeld)}</span></div>
          </div>
          {v.myWaRelease ? <div style={{fontSize: "12px", color: "#647182", marginTop: "-4px"}}>{I(v.myWaRelease)}</div> : null}
          <span style={{...heading, marginTop: "6px"}}>My referrals</span>
          {v.myWaRefsMsg ? <div style={{fontSize: "13px", color: "#647182"}}>{I(v.myWaRefsMsg)}</div> : <div style={{border: "1px solid #eef2f6", borderRadius: "14px", overflow: "hidden", flexShrink: "0"}}>
            {list(v.myWaRefs).map((_r, _i2) => (
              <React.Fragment key={_r?.rowKey ?? _i2}>
                <div style={{display: "flex", alignItems: "center", gap: "10px", padding: "10px 14px", borderTop: _i2 ? "1px solid #f3f5f8" : "0"}}>
                  <span style={{flex: "1", minWidth: "0", display: "flex", flexDirection: "column", gap: "2px"}}>
                    <span style={{fontWeight: "700", color: "#0A2550", fontSize: "13px"}}>{I(_r?.label)}</span>
                    <span style={{fontSize: "12px", color: "#647182", lineHeight: "1.4", overflowWrap: "anywhere"}}>{I(_r?.sub)}</span>
                  </span>
                  <span style={css(`font-family:'Rubik',sans-serif;font-weight:700;font-size:14px;color: ${_r?.color ?? ""}`)}>{I(_r?.points)}</span>
                </div>
              </React.Fragment>
            ))}
          </div>}
          <span style={{...heading, marginTop: "6px"}}>Wallet history</span>
          {v.myWaHistEmpty ? <div style={{fontSize: "13px", color: "#647182"}}>{I(v.myWaHistText)}</div> : <div style={{border: "1px solid #eef2f6", borderRadius: "14px", overflow: "hidden", flexShrink: "0"}}>
            {list(v.myWaHist).map((_e, _i1) => (
              <React.Fragment key={_e?.rowKey ?? _i1}>
                <div style={{display: "flex", alignItems: "center", gap: "10px", padding: "10px 14px", borderTop: _i1 ? "1px solid #f3f5f8" : "0"}}>
                  <span style={{flex: "1", minWidth: "0", display: "flex", flexDirection: "column", gap: "2px"}}>
                    <span style={{fontWeight: "700", color: "#0A2550", fontSize: "13px"}}>{I(_e?.label)}</span>
                    <span style={{fontSize: "12px", color: "#647182", lineHeight: "1.4", overflowWrap: "anywhere"}}>{I(_e?.sub)}</span>
                  </span>
                  <span style={css(`font-family:'Rubik',sans-serif;font-weight:700;font-size:14px;color: ${_e?.color ?? ""}`)}>{I(_e?.points)}</span>
                </div>
              </React.Fragment>
            ))}
          </div>}
          </>}
        </div>
        <div style={{padding: "14px 24px", borderTop: "1px solid #eef2f6", display: "flex", gap: "10px", justifyContent: "flex-end"}}>
          <button onClick={v.closeMyWa} style={{height: "42px", padding: "0 18px", border: "1px solid #cfd8e3", borderRadius: "999px", background: "#fff", color: "#3b4a5c", fontWeight: "700", cursor: "pointer"}}>Close</button>
        </div>
      </div>
    </>
  );
}
