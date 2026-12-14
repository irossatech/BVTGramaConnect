// Citizens & wallet (BVTGC-139/140; redesign approved by the owner 2026-12-12): four tabs, Accounts, Officials'
// wallets, Referrals and Wallet entries, each a toolbar (search, filters, Clear, Export), the count and a table. A
// decision queue on every other tab leads to the referrals waiting for a Super Admin. Rows open the account panel
// on a click anywhere. No full email or mobile number: the masked email and the last 4 digits only.
import { I, list } from "../../shared/dc";
import type { View } from "../Console";
import { EmptyState, Filter, OpenButton, OpenRow, Pager, PillButton, SearchBox, SearchSelect, SrOnly, StatusPills, TableFrame, Tag, Tone, ctl, strong, sub, td, th } from "../ui/parts";

const WALLET = "M3 7a2 2 0 0 1 2-2h13v4M3 7v10a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2zM16 14h.01";
const REFER = "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M22 11h-6";
const bar = {display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap"} as const;
const head = {background: "#f7f9fb", color: "#647182", textAlign: "left", fontSize: "12px"} as const;
const num = {...td, textAlign: "right", fontFamily: "'Rubik',sans-serif", fontWeight: "700", color: "#0A2550", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap"} as const;
const cell = {padding: "11px 16px", color: "#3b4a5c", verticalAlign: "middle"} as const;
const small = {height: "30px", padding: "0 12px", borderRadius: "999px", fontWeight: "700", cursor: "pointer", fontSize: "12px", whiteSpace: "nowrap", border: "0", color: "#fff"} as const;

export default function CitizensWallet({ v }: { v: View }) {
  return (
    <>
      {list(v.waCards).length > 1 ? <StatusPills items={v.waCards} label="Citizens & wallet" /> : null}
      {v.waIsAccounts ? <Accounts v={v} /> : null}
      {v.waIsOfficials ? <Officials v={v} /> : null}
      {v.waIsReferrals ? <Referrals v={v} /> : null}
      {v.waIsEntries ? <Entries v={v} /> : null}
    </>
  );
}

function Accounts({ v }: { v: View }) {
  return (
    <>
      <div className="sa-bar" style={bar}>
        <SearchBox value={v.waQ} onChange={v.onWaQ} label="Search wallet accounts" placeholder="Name, last 4 digits or code" />
        {v.waShowVillage ? <SearchSelect name="village" aria-label="Village" value={v.waVillage} onChange={v.onWaVillage} style={ctl}>
            {list(v.waVillageOpts).map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </SearchSelect> : null}
        <Filter name="status" label="Status" value={v.waStatus} onChange={v.onWaStatus} opts={v.waStatusOpts} />
        {v.waFiltered ? <PillButton onClick={v.clearWaFilters}>Clear filters</PillButton> : null}
        {v.waPilotNote ? <span style={{fontSize: "12.5px", color: "#647182"}}>{I(v.waPilotNote)}</span> : null}
        <span style={{flex: "1"}} />
        <PillButton onClick={v.openFind}>Find by mobile or email</PillButton>
      </div>
      {v.waEmpty ? <EmptyState title={v.waEmptyText} hint={v.waEmptyHint} icon={WALLET} /> : <TableFrame count={v.waCountText} minWidth="760px">
        <thead>
          <tr style={head}>
            <th style={th}>Citizen</th>
            <th style={th}>Village</th>
            <th style={th}>Email</th>
            <th style={{...th, width: "130px", textAlign: "right"}}>Points</th>
            <th style={{...th, width: "100px"}}>Status</th>
            <th style={{...th, width: "80px"}}><SrOnly>Open</SrOnly></th>
          </tr>
        </thead>
        <tbody>
          {list(v.waRows).map((r, i) => (
            <OpenRow key={r?.rowKey ?? i} on={r?.on} open={r?.open}>
              <td style={td}>
                <div style={strong}>{I(r?.name)}</div>
                <div style={{...sub, fontVariantNumeric: "tabular-nums"}}>{r?.noNumber ? <Tag warn>No number</Tag> : I(r?.mobile)}</div>
              </td>
              <td style={td}>{I(r?.village)}</td>
              <td style={td}>{I(r?.email)}</td>
              <td style={num}>{I(r?.points)}{r?.held ? <Tag warn title="Points on hold">{I(r?.held)}</Tag> : null}</td>
              <td style={td}><Tone label={r?.statusLabel} bg={r?.sbg} color={r?.scolor} /></td>
              <td style={{...td, textAlign: "right"}}><OpenButton open={r?.open} label={"Open the account of " + (r?.name || "")} /></td>
            </OpenRow>
          ))}
        </tbody>
      </TableFrame>}
      {v.waPager?.show ? <Pager p={v.waPager} /> : null}
    </>
  );
}

// Officials' wallets (official wallet): every official's points and referral code; a row opens the same panel as a
// citizen's, with the history and, for holders of wallet.adjust_points, Adjust points.
function Officials({ v }: { v: View }) {
  return (
    <>
      <div className="sa-bar" style={bar}>
        <SearchBox value={v.waOffQ} onChange={v.onWaOffQ} label="Search officials' wallets" placeholder="Name, username, last 4 digits or code" />
        <Filter name="show" label="Show" value={v.waOffShow} onChange={v.onWaOffShow} opts={v.waOffShowOpts} />
      </div>
      {v.waOffEmpty ? <EmptyState title={v.waOffEmptyText} hint={v.waOffEmptyHint} icon={WALLET} /> : <TableFrame count={v.waOffCountText} minWidth="820px">
        <thead>
          <tr style={head}>
            <th style={th}>Official</th>
            <th style={th}>Role</th>
            <th style={th}>Email</th>
            <th style={{...th, width: "110px"}}>Code</th>
            <th style={{...th, width: "130px", textAlign: "right"}}>Points</th>
            <th style={{...th, width: "100px"}}>Status</th>
            <th style={{...th, width: "80px"}}><SrOnly>Open</SrOnly></th>
          </tr>
        </thead>
        <tbody>
          {list(v.waOffRows).map((r, i) => (
            <OpenRow key={r?.rowKey ?? i} on={r?.on} open={r?.open}>
              <td style={td}>
                <div style={strong}>{I(r?.name)}</div>
                <div style={{...sub, fontVariantNumeric: "tabular-nums"}}>{I(r?.mobile)}</div>
              </td>
              <td style={td}>{I(r?.roles)}</td>
              <td style={td}>{I(r?.email)}{r?.unconfirmed ? <Tag warn>Not confirmed</Tag> : null}</td>
              <td style={{...td, letterSpacing: ".04em"}}>{I(r?.code)}</td>
              <td style={num}>{I(r?.points)}{r?.held ? <Tag warn title="Points on hold">{I(r?.held)}</Tag> : null}</td>
              <td style={td}><Tone label={r?.statusLabel} bg={r?.sbg} color={r?.scolor} /></td>
              <td style={{...td, textAlign: "right"}}><OpenButton open={r?.open} label={"Open the wallet of " + (r?.name || "")} /></td>
            </OpenRow>
          ))}
        </tbody>
      </TableFrame>}
      {v.waOffPager?.show ? <Pager p={v.waOffPager} /> : null}
    </>
  );
}

function Referrals({ v }: { v: View }) {
  return (
    <>
      <div className="sa-bar" style={bar}>
        <StatusPills items={v.waRefTabs} label="Referral status" />
        <Filter name="referrer_type" label="Referred by" value={v.waRefType} onChange={v.onWaRefType} opts={v.waRefTypeOpts} />
        <SearchBox value={v.waRefQ} onChange={v.onWaRefQ} label="Search referrals" placeholder="Name, last 4 digits or code" />
        <PillButton onClick={v.exportRefs} busy={v.exportingRefs}>{v.exportingRefs ? "Exporting…" : "Export CSV"}</PillButton>
      </div>
      {v.waRefEmpty ? <EmptyState title={v.waRefEmptyText} hint={v.waRefEmptyHint} icon={REFER} /> : v.waRefInbox ? <Inbox v={v} /> : <TableFrame count={v.waRefCountText} minWidth="1000px" fixed>
        <thead>
          <tr style={head}>
            <th style={{...th, width: "250px"}}>Invited by</th>
            <th style={{...th, width: "28px", padding: "12px 0"}}><SrOnly>invited</SrOnly></th>
            <th style={{...th, width: "220px"}}>New citizen</th>
            <th style={{...th, width: "90px"}}>Joined</th>
            <th style={th}>Outcome</th>
            {v.waRefActs ? <th style={{...th, width: "170px"}}><SrOnly>Decision</SrOnly></th> : null}
          </tr>
        </thead>
        <tbody>
          {list(v.waRefRows).map((r, i) => (
            <tr key={r?.rowKey ?? i} style={{borderTop: "1px solid #f3f5f8"}}>
              <td style={cell}><Person name={r?.referrer} sub={r?.referrerSub} official={r?.referrerOfficial} multiplier={r?.multiplier} /></td>
              <td style={{padding: "11px 0", color: "#9aa6b2"}}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{display: "block"}}><path d="M5 12h14M13 6l6 6-6 6" /></svg></td>
              <td style={cell}><Person name={r?.referee} sub={r?.refereeSub} /></td>
              <td style={{...cell, whiteSpace: "nowrap"}}>{I(r?.joined)}</td>
              <td style={cell}>
                <div style={{display: "flex", alignItems: "center", gap: "4px 10px", flexWrap: "wrap", fontSize: "12.5px", color: "#647182"}}>
                  <Tone label={r?.statusLabel} bg={r?.sbg} color={r?.scolor} />
                  {r?.why ? <span style={{color: "#3b4a5c"}}>{I(r?.why)}</span> : null}
                  {r?.decidedBy ? <span style={{whiteSpace: "nowrap"}}>{I(r?.decidedBy)}</span> : null}
                  {r?.comment ? <span style={{color: "#3b4a5c", fontStyle: "italic", overflowWrap: "anywhere"}}>{"“"}{I(r?.comment)}{"”"}</span> : null}
                </div>
              </td>
              {v.waRefActs ? <td style={{...cell, textAlign: "right"}}>
                <span style={{display: "inline-flex", gap: "6px"}}>
                  {r?.canConfirm ? <button onClick={r?.confirm} style={{...small, background: "#1F8A3B"}}>Confirm</button> : null}
                  {r?.canReject ? <button onClick={r?.reject} style={{...small, background: "#b3261e"}}>Reject</button> : null}
                </span>
              </td> : null}
            </tr>
          ))}
        </tbody>
      </TableFrame>}
      {v.waRefPager?.show ? <Pager p={v.waRefPager} /> : null}
    </>
  );
}

/** A side of a referral: the name on one line (Official and × 2 beside it), the digits and code under it. */
function Person({ name, sub: line, official, multiplier }: { name?: string; sub?: string; official?: boolean; multiplier?: string }) {
  return (
    <>
      <div style={{display: "flex", alignItems: "center", gap: "6px", minWidth: "0"}}>
        <span style={{...strong, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap"}} title={name}>{I(name)}</span>
        {official ? <Tag>{"Official"}{multiplier ? " " + multiplier : ""}</Tag> : null}
      </div>
      {line ? <div style={{...sub, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums"}}>{I(line)}</div> : null}
    </>
  );
}

/** Waiting referrals as a decision inbox: who invited whom, when the hourly job decides it, and the two decisions. */
function Inbox({ v }: { v: View }) {
  return (
    <div style={{display: "flex", flexDirection: "column", gap: "10px"}}>
      {v.waRefCountText ? <span aria-live="polite" style={{fontSize: "12.5px", color: "#647182"}}>{v.waRefCountText}{" waiting. Confirm early to give both citizens their points now, or reject with a comment they will see."}</span> : null}
      {list(v.waRefRows).map((r, i) => (
        <article key={r?.rowKey ?? i} style={{display: "flex", alignItems: "center", gap: "20px", padding: "16px 18px", background: "#fff", border: "1px solid #eef2f6", borderRadius: "14px"}}>
          <div style={{flex: "1", minWidth: "0", display: "grid", gridTemplateColumns: "1fr 24px 1fr", alignItems: "center", gap: "12px"}}>
            <div style={{minWidth: "0"}}>
              <div style={{fontSize: "11.5px", fontWeight: "700", color: "#647182", textTransform: "uppercase", letterSpacing: ".04em"}}>Invited by</div>
              <div style={{marginTop: "2px"}}><Person name={r?.referrer} sub={r?.referrerSub} official={r?.referrerOfficial} multiplier={r?.multiplier} /></div>
            </div>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9aa6b2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            <div style={{minWidth: "0"}}>
              <div style={{fontSize: "11.5px", fontWeight: "700", color: "#647182", textTransform: "uppercase", letterSpacing: ".04em"}}>New citizen</div>
              <div style={{marginTop: "2px"}}><Person name={r?.referee} sub={r?.refereeSub ? r.refereeSub + " · joined " + r.joined : "joined " + (r?.joined || "")} /></div>
            </div>
          </div>
          <div style={{width: "190px", flexShrink: "0", fontSize: "12.5px", color: "#7a4a0e", fontWeight: "600"}}>
            {I(r?.due)}
            <div style={{...sub, fontWeight: "400"}}>{"on "}{I(r?.decideAfter)}</div>
          </div>
          <span style={{display: "inline-flex", gap: "8px", flexShrink: "0"}}>
            {r?.canReject ? <button onClick={r?.reject} style={{height: "36px", padding: "0 16px", borderRadius: "999px", fontWeight: "700", cursor: "pointer", fontSize: "13px", background: "#fff", color: "#b3261e", border: "1px solid #e8b4b0"}}>Reject</button> : null}
            {r?.canConfirm ? <button onClick={r?.confirm} style={{height: "36px", padding: "0 18px", borderRadius: "999px", fontWeight: "700", cursor: "pointer", fontSize: "13px", background: "#1F8A3B", color: "#fff", border: "0"}}>Confirm</button> : null}
          </span>
        </article>
      ))}
    </div>
  );
}

function Entries({ v }: { v: View }) {
  const date = {display: "flex", alignItems: "center", gap: "6px", fontSize: "12.5px", color: "#647182"} as const;
  return (
    <>
      <div className="sa-bar" style={bar}>
        <Filter name="kind" label="Kind" value={v.waEntKind} onChange={v.onWaEntKind} opts={v.waKindOpts} />
        <Filter name="status" label="Status" value={v.waEntStatus} onChange={v.onWaEntStatus} opts={v.waEntStatusOpts} />
        <label style={date}>From<input type="date" value={v.waEntFrom ?? ""} onChange={v.onWaEntFrom} style={{...ctl, minWidth: "0"}} /></label>
        <label style={date}>To<input type="date" value={v.waEntTo ?? ""} onChange={v.onWaEntTo} style={{...ctl, minWidth: "0"}} /></label>
        {v.waEntFiltered ? <PillButton onClick={v.clearEntFilters}>Clear filters</PillButton> : null}
        <span style={{flex: "1"}} />
        <PillButton onClick={v.exportEntries} busy={v.exportingEntries}>{v.exportingEntries ? "Exporting…" : "Export CSV"}</PillButton>
      </div>
      {v.waEntEmpty ? <EmptyState title={v.waEntEmptyText} hint="" icon={WALLET} /> : <TableFrame count={v.waEntCountText} minWidth="820px">
        <thead>
          <tr style={head}>
            <th style={{...th, width: "120px"}}>When</th>
            <th style={th}>Whose wallet</th>
            <th style={{...th, width: "140px"}}>Kind</th>
            <th style={{...th, width: "90px", textAlign: "right"}}>Points</th>
            <th style={{...th, width: "110px"}}>Status</th>
            <th style={th}>Reason</th>
          </tr>
        </thead>
        <tbody>
          {list(v.waEntRows).map((e, i) => (
            <tr key={e?.rowKey ?? i} style={{borderTop: "1px solid #f3f5f8", verticalAlign: "top"}}>
              <td style={{...td, whiteSpace: "nowrap"}}>{I(e?.when)}</td>
              <td style={td}>
                <div style={strong}>{I(e?.citizen)}{e?.official ? <Tag>Official</Tag> : null}</div>
                {e?.last4 ? <div style={sub}>{I(e?.last4)}</div> : null}
              </td>
              <td style={td}>{I(e?.kind)}</td>
              <td style={{...num, color: e?.pointsColor}}>{I(e?.points)}</td>
              <td style={td}><Tone label={e?.statusLabel} bg={e?.sbg} color={e?.scolor} /></td>
              <td style={{...td, overflowWrap: "anywhere"}}>{I(e?.reason)}{e?.by ? <div style={sub}>{"by "}{I(e?.by)}</div> : null}</td>
            </tr>
          ))}
        </tbody>
      </TableFrame>}
      {v.waEntPager?.show ? <Pager p={v.waEntPager} /> : null}
    </>
  );
}
