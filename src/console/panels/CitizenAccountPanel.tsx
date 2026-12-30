// A citizen's (or an official's) wallet account (BVTGC-139/140; redesign approved by the owner 2026-12-12): who it
// is, the balance, the details the Super Admin may see (masked email, last 4 digits), the actions by purpose
// (points; help after a call-back; access) and the wallet history. Not panels/CitizenDetail.tsx (blocked phones).
import { I, list } from "../../shared/dc";
import type { View } from "../Console";
import { ActButton, Facts, PanelHeading, PointsList, SidePanel, Tag, Tone } from "../ui/parts";

const Acts = ({items}: {items?: View["waHelpActs"]}) => (
  <div style={{display: "flex", gap: "8px", flexWrap: "wrap"}}>
    {list(items).map((a) => <ActButton key={a.label} label={a.label} look={a.look} go={a.go} />)}
  </div>
);

export default function CitizenAccountPanel({ v }: { v: View }) {
  const w = v.wa;
  const verified = (ok?: boolean, words?: string) => <Tag warn={!ok} ok={ok}>{words}</Tag>;
  return (
    <SidePanel label={"Wallet account of " + (w?.name || "")} close={v.closeWa}
      head={<>
        <div style={{display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap"}}>
          <span style={{fontFamily: "'Rubik',sans-serif", fontSize: "18px", fontWeight: "700", color: "#0A2550"}}>{I(w?.name)}</span>
          <Tone label={w?.statusLabel} bg={w?.sbg} color={w?.scolor} />
        </div>
        <div style={{fontSize: "12px", color: "#647182", marginTop: "2px"}}>{w?.official ? <>{"Official · "}{I(w?.roles)}</> : <>{"Joined "}{I(w?.joined)}{" · last active "}{I(w?.lastActive)}</>}</div>
      </>}
      foot={list(v.waPointsActs).length ? <><Acts items={v.waPointsActs} /><span style={{flex: "1"}} /><ActButton label="Close" look="secondary" go={v.closeWa} /></> : <><span style={{flex: "1"}} /><ActButton label="Close" look="secondary" go={v.closeWa} /></>}>
      {w?.deleted ? <div style={{background: "#eef2f6", color: "#3b4a5c", borderRadius: "10px", padding: "10px 12px", fontSize: "13px", lineHeight: "1.45"}}>{"Deleted on "}{I(w?.deletedOn)}{". Name, email and number removed; the history stays."}</div> : null}
      {/* 20 Dec 2026 (owner): one clean column. Details, then the points with their history, then referrals, then the
          actions; the name is in the header, the balance beside Wallet history, the call-back rules in each dialog. */}
      <PanelHeading>Details</PanelHeading>
      <Facts rows={[
        ...(w?.official ? [{label: "Username", value: w?.username ? I(w.username) : <span style={{color: "#647182", fontWeight: "400"}}>Loading…</span>}] : []),
        w?.official ? {label: "Role", value: I(w?.roles)} : {label: "Village", value: I(w?.village)},
        {label: "Mobile", value: <>{I(w?.mobile)}{w?.deleted || w?.official ? null : verified(w?.mobileOk, w?.mobileVerified)}</>},
        {label: "Email", value: <>{I(w?.email)}{w?.deleted ? null : verified(w?.emailOk, w?.emailVerified)}</>},
        {label: "Referral code", value: <span style={{letterSpacing: ".06em"}}>{I(w?.code)}</span>},
        ...(v.waShowRefs ? [{label: "Referred by", value: <>{I(v.waReferredBy)}{v.waReferredOfficial ? <Tag>Official</Tag> : null}</>}] : []),
        ...(w?.official ? [] : [{label: "Active days", value: I(w?.activeFor)}, {label: "Subscription", value: w?.subscribed ? "Subscribed" : "Normal"}]),
      ]} />
      {v.waCanHistory || !w?.deleted ? <>
          <PanelHeading note={v.waHistMore} link={v.waHistAll} aside={w?.deleted ? null : <span style={{fontVariantNumeric: "tabular-nums"}}>{I(w?.confirmed)}<span style={{marginLeft: "4px", fontFamily: "inherit", fontSize: "12px", fontWeight: "600", color: "#647182"}}>{"points" + (w?.worth ? " · " + w.worth : "")}</span></span>}>Wallet history</PanelHeading>
          {v.waCanHistory ? <PointsList rows={v.waHist} empty={v.waHistEmpty ? v.waHistText : ""} /> : null}
        </> : null}
      {v.waShowRefs ? <>
          <PanelHeading note={v.waRefsMore} link={v.waRefsAll}>{v.waRefsTitle}</PanelHeading>
          <PointsList rows={v.waRefsList} empty={v.waRefsEmpty ? v.waRefsText : ""} />
        </> : null}
      {list(v.waHelpActs).length || list(v.waAccessActs).length ? <>
          <PanelHeading>Account</PanelHeading>
          <Acts items={[...list(v.waHelpActs), ...list(v.waAccessActs)]} />
        </> : null}
    </SidePanel>
  );
}
