// My wallet (profile menu, official wallet): the signed-in Super Admin's own referral code, invite link and points,
// like "Invite friends" in the citizens' app. Same panel parts as the account panel (CitizenAccountPanel.tsx).
import { I } from "../../shared/dc";
import type { View } from "../Console";
import { ActButton, Balance, PanelHeading, PointsList, SidePanel } from "../ui/parts";

const row = {display: "flex", alignItems: "center", gap: "10px", padding: "12px 14px"} as const;
const field = {fontSize: "12px", fontWeight: "600", color: "#647182"} as const;

export default function MyWalletPanel({ v }: { v: View }) {
  return (
    <SidePanel label="My wallet" close={v.closeMyWa}
      head={<>
        <div style={{fontFamily: "'Rubik',sans-serif", fontSize: "18px", fontWeight: "700", color: "#0A2550"}}>My wallet</div>
        <div style={{fontSize: "12px", color: "#647182", marginTop: "2px"}}>{I(v.myWaReward)}</div>
      </>}
      foot={<><span style={{flex: "1"}} /><ActButton label="Close" look="secondary" go={v.closeMyWa} /></>}>
      {v.myWaWaits ? (
        <div role="status" style={{padding: "14px 16px", borderRadius: "12px", background: "#FDF0E4", color: "#9a4a0c", fontSize: "13.5px", fontWeight: "600", lineHeight: "1.5"}}>
          Open the Grama Connect app on your Android phone once, logged in as you. Your wallet and referral code open then: the app records the phone, so nobody can invite themselves.
        </div>
      ) : <>
        <Balance confirmed={v.myWaConfirmed} held={v.myWaHeld} note={v.myWaRelease} />
        <PanelHeading note="Share the link on WhatsApp or anywhere. A citizen who opens it sees your code beside the app download, to type in when they open a wallet account.">Invite citizens</PanelHeading>
        <div style={{border: "1px solid #eef2f6", borderRadius: "14px", overflow: "hidden", flexShrink: "0"}}>
          <div style={row}>
            <span style={{flex: "1", minWidth: "0", display: "flex", flexDirection: "column", gap: "2px"}}><span style={field}>Your referral code</span><span style={{fontFamily: "'Rubik',sans-serif", fontSize: "20px", fontWeight: "700", color: "#0A2550", letterSpacing: ".08em"}}>{I(v.myWaCode)}</span></span>
            <ActButton label="Copy code" look="primary" go={v.myWaCopyCode} />
          </div>
          <div style={{...row, borderTop: "1px solid #f3f5f8"}}>
            <span style={{flex: "1", minWidth: "0", display: "flex", flexDirection: "column", gap: "2px"}}><span style={field}>Invite link</span><span style={{fontSize: "13.5px", fontWeight: "600", color: "#17212e", overflowWrap: "anywhere"}}>{I(v.myWaUrl)}</span></span>
            <ActButton label="Copy link" look="secondary" go={v.myWaCopyUrl} />
          </div>
        </div>
        <PanelHeading>My referrals</PanelHeading>
        <PointsList rows={v.myWaRefs} empty={v.myWaRefsMsg} />
        <PanelHeading>Wallet history</PanelHeading>
        <PointsList rows={v.myWaHist} empty={v.myWaHistEmpty ? v.myWaHistText : ""} />
      </>}
    </SidePanel>
  );
}
