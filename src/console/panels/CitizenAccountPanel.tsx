// A citizen's (or an official's) wallet account (BVTGC-139/140; redesign approved by the owner 2026-12-12): who it
// is, the balance, the details the Super Admin may see (masked email, last 4 digits), the actions by purpose
// (points; help after a call-back; access) and the wallet history. Not panels/CitizenDetail.tsx (blocked phones).
import { I, list } from "../../shared/dc";
import type { View } from "../Console";
import { ActButton, Balance, Facts, PanelHeading, PointsList, SidePanel, Tag, Tone } from "../ui/parts";

const Acts = ({items}: {items?: View["waHelpActs"]}) => (
  <div style={{display: "flex", gap: "8px", flexWrap: "wrap"}}>
    {list(items).map((a) => <ActButton key={a.label} label={a.label} look={a.look} go={a.go} />)}
  </div>
);

export default function CitizenAccountPanel({ v }: { v: View }) {
  const w = v.wa;
  const verified = (ok?: boolean, words?: string) => <Tag warn={!ok}>{words}</Tag>;
  return (
    <SidePanel label={"Wallet account of " + (w?.name || "")} close={v.closeWa}
      head={<>
        <div style={{display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap"}}>
          <span style={{fontFamily: "'Rubik',sans-serif", fontSize: "18px", fontWeight: "700", color: "#0A2550"}}>{I(w?.name)}</span>
          <Tone label={w?.statusLabel} bg={w?.sbg} color={w?.scolor} />
        </div>
        <div style={{fontSize: "12px", color: "#647182", marginTop: "2px"}}>{w?.official ? <>{"Official · "}{I(w?.roles)}</> : <>{"Joined "}{I(w?.joined)}{" · last active "}{I(w?.lastActive)}{" · "}{I(w?.activeFor)}</>}</div>
      </>}
      foot={list(v.waPointsActs).length ? <><Acts items={v.waPointsActs} /><span style={{flex: "1"}} /><ActButton label="Close" look="secondary" go={v.closeWa} /></> : <><span style={{flex: "1"}} /><ActButton label="Close" look="secondary" go={v.closeWa} /></>}>
      {w?.deleted ? <div style={{background: "#eef2f6", color: "#3b4a5c", borderRadius: "10px", padding: "10px 12px", fontSize: "13px", lineHeight: "1.45"}}>{"Deleted on "}{I(w?.deletedOn)}{". The name, email and number were removed; the wallet history stays."}</div>
        : <Balance confirmed={w?.confirmed} held={w?.held} note={w?.releaseNote} />}
      <PanelHeading>Details</PanelHeading>
      <Facts rows={[
        {label: "Name", value: I(w?.fullName)},
        ...(w?.official ? [{label: "Username", value: w?.username ? I(w.username) : <span style={{color: "#647182", fontWeight: "400"}}>Loading…</span>}] : []),
        w?.official ? {label: "Role", value: I(w?.roles)} : {label: "Village", value: I(w?.village)},
        {label: "Mobile", value: <>{I(w?.mobile)}{w?.deleted || w?.official ? null : verified(w?.mobileOk, w?.mobileVerified)}</>},
        {label: "Email", value: <>{I(w?.email)}{w?.deleted ? null : verified(w?.emailOk, w?.emailVerified)}</>},
        {label: "Referral code", value: <span style={{letterSpacing: ".06em"}}>{I(w?.code)}</span>},
      ]} />
      {list(v.waHelpActs).length ? <>
          <PanelHeading note="Only after you have called the citizen back on the account’s number.">Help a caller</PanelHeading>
          <Acts items={v.waHelpActs} />
        </> : null}
      {v.waCanHistory ? <>
          <PanelHeading note={v.waHistMore}>Wallet history</PanelHeading>
          <PointsList rows={v.waHist} empty={v.waHistEmpty ? v.waHistText : ""} />
        </> : null}
      {list(v.waAccessActs).length ? <>
          <PanelHeading note="Every action asks for a reason, saved in the audit log.">Account access</PanelHeading>
          <Acts items={v.waAccessActs} />
        </> : null}
    </SidePanel>
  );
}
