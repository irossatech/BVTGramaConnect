// Citizens & wallet (BVTGC-139/140; redesign approved by the owner 2026-12-12): Referrals and Wallet entries (Accounts
// moved to the Citizens page and Officials' wallets to the Referral tree, 20 Dec 2026), each a toolbar (search, filters, Clear, Export), the count and
// a table. Rows open the account panel on a click anywhere. No full email or mobile number: the masked email and the last 4 digits only.
import React from "react";
import { I, list } from "../../shared/dc";
import type { View } from "../Console";
import { Balance, EmptyState, Facts, Filter, GoCell, OpenRow, PanelHeading, Pager, PillButton, SearchBox, SearchSelect, SegmentTabs, SidePanel, SrOnly, StatusPills, TableFrame, Tag, Tone, ctl, strong, sub, td, th } from "../ui/parts";

const WALLET = "M3 7a2 2 0 0 1 2-2h13v4M3 7v10a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2zM16 14h.01";
const REFER = "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M22 11h-6";
const bar = {display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap"} as const;
const head = {background: "#f7f9fb", color: "#647182", textAlign: "left", fontSize: "12px"} as const;
const num = {...td, textAlign: "right", fontFamily: "'Rubik',sans-serif", fontWeight: "700", color: "#0A2550", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap"} as const;
const cell = {padding: "11px 16px", color: "#3b4a5c", verticalAlign: "middle"} as const;

export default function CitizensWallet({ v }: { v: View }) {
  return (
    <>
      {list(v.waCards).length > 1 ? <SegmentTabs items={v.waCards} label="Referrals & points" /> : null}
      {v.waIsReferrals ? <Referrals v={v} /> : null}
      {v.waIsEntries ? <Entries v={v} /> : null}
    </>
  );
}

/** The Citizens page (20 Dec 2026): every citizen with a wallet account, who invited them, and when they joined.
 * The one list of citizen accounts (the Accounts tab of Citizens & wallet was folded in here). */
export function Citizens({ v }: { v: View }) {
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
      {v.waEmpty ? <EmptyState title={v.waEmptyText} hint={v.waEmptyHint} icon={WALLET} retry={v.waRetry} /> : <CitizenTable v={v} />}
      {v.waPager?.show ? <Pager p={v.waPager} /> : null}
    </>
  );
}

/** The Citizens page's table (20 Dec 2026): who each citizen is and how to reach them, who brought them in, whom
 * they brought in, their points, and whether they still use the app. Email sits under the name: masked, it is a hint,
 * not a column to read. */
function CitizenTable({ v }: { v: View }) {
  const right = {...th, textAlign: "right" as const};
  // No inviter, nobody invited, or not known yet: quiet grey, the same in both columns.
  const quiet = {...td, color: "#647182"};
  const count = (n?: string) => n === "0" || n === "—" ? {...quiet, textAlign: "right" as const} : num;
  return (
    <TableFrame count={v.waCountText} minWidth="0" tight>
      <thead>
        <tr style={head}>
          <th style={th}>Citizen</th>
          <th style={th}>Village</th>
          <th style={th}>Referred by</th>
          <th style={right}>Referrals</th>
          <th style={right}>Points</th>
          <th style={right}>Active days</th>
          <th style={th}>Last active</th>
          <th style={th}>Joined</th>
          <th style={th}>Status</th>
          <th style={{...th, padding: "12px 16px 12px 0", width: "14px"}}><SrOnly>Open</SrOnly></th>
        </tr>
      </thead>
      <tbody>
        {list(v.waRows).map((r, i) => (
          <OpenRow key={r?.rowKey ?? i} on={r?.on} open={r?.open} label={"Open the account of " + (r?.name || "")}>
            <td className="sa-main sa-top" style={td}>
              <div style={strong}>{I(r?.name)}{r?.subscribed ? <Tag ok>Subscribed</Tag> : null}</div>
              <div style={{...sub, fontVariantNumeric: "tabular-nums"}}>{r?.noNumber ? <Tag warn>No number</Tag> : I(r?.mobile)}</div>
              <div style={sub}>{I(r?.email)}{r?.emailUnconfirmed ? <Tag warn>Not confirmed</Tag> : null}</div>
            </td>
            <td className="sa-up" data-l="Village" style={td}>{I(r?.village)}</td>
            <td className="sa-main" data-l="Referred by" style={r?.referredNone ? quiet : td}>{I(r?.referredBy)}{r?.referredOfficial ? <>{" "}<span style={{marginLeft: "-6px"}}><Tag>Official</Tag></span></> : null}</td>
            <td data-l="Referrals" style={count(r?.invited)}>{I(r?.invited)}</td>
            <td className="sa-flat" data-l="Points" style={{...count(r?.points), whiteSpace: "nowrap"}}>{I(r?.points)}{r?.worth ? <span style={{...sub, marginLeft: "8px", fontWeight: "600", color: "#1d7a33"}}>{r.worth}</span> : null}</td>
            <td data-l="Active days" style={count(r?.daysActive)}>{I(r?.daysActive)}</td>
            <td data-l="Last active" style={td}>{I(r?.lastSeen)}</td>
            <td data-l="Joined" style={{...td, whiteSpace: "nowrap"}}>{I(r?.joined)}</td>
            <td className="sa-up sa-acts" style={td}><Tone label={r?.statusLabel} bg={r?.sbg} color={r?.scolor} /></td>
            <GoCell />
          </OpenRow>
        ))}
      </tbody>
    </TableFrame>
  );
}

// Officials' wallets (official wallet): every official's points and referral code; a row opens the same panel as a
// citizen's, with the history and, for holders of wallet.adjust_points, Adjust points.
function Referrals({ v }: { v: View }) {
  return (
    <>
      <div className="sa-bar" style={bar}>
        <StatusPills items={v.waRefTabs} label="Referral status" />
        <Filter name="referrer_type" label="Referred by" value={v.waRefType} onChange={v.onWaRefType} opts={v.waRefTypeOpts} />
        <SearchBox value={v.waRefQ} onChange={v.onWaRefQ} label="Search referrals" placeholder="Name, last 4 digits or code" />
        <PillButton onClick={v.exportRefs} busy={v.exportingRefs}>{v.exportingRefs ? "Exporting…" : "Export CSV"}</PillButton>
      </div>
      {v.waRefEmpty ? <EmptyState title={v.waRefEmptyText} hint={v.waRefEmptyHint} icon={REFER} retry={v.waRefRetry} /> : <TableFrame count={v.waRefCountText} minWidth="820px" fixed>
        <thead>
          <tr style={head}>
            <th style={{...th, width: "30%"}}>Referred by</th>
            <th style={{...th, width: "28px", padding: "12px 0"}}><SrOnly>invited</SrOnly></th>
            <th style={{...th, width: "25%"}}>New citizen</th>
            <th style={{...th, width: "90px"}}>Joined</th>
            <th style={th}>Outcome</th>
          </tr>
        </thead>
        <tbody>
          {list(v.waRefRows).map((r, i) => (
            <tr key={r?.rowKey ?? i} style={{borderTop: "1px solid #f3f5f8"}}>
              <td className="sa-main" style={cell}><Person name={r?.referrer} sub={r?.referrerSub} official={r?.referrerOfficial} multiplier={r?.multiplier} /></td>
              <td className="sa-wide" style={{padding: "11px 0", color: "#9aa6b2"}}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{display: "block"}}><path d="M5 12h14M13 6l6 6-6 6" /></svg></td>
              <td className="sa-main" data-l="New citizen" style={cell}><Person name={r?.referee} sub={r?.refereeSub} /></td>
              <td data-l="Joined" style={{...cell, whiteSpace: "nowrap"}}>{I(r?.joined)}</td>
              <td style={cell}>
                <div style={{display: "flex", alignItems: "center", gap: "4px 10px", flexWrap: "wrap", fontSize: "12.5px", color: "#647182"}}>
                  <Tone label={r?.statusLabel} bg={r?.sbg} color={r?.scolor} />
                  {r?.why ? <span style={{color: "#3b4a5c"}}>{I(r?.why)}</span> : null}
                  {r?.decidedBy ? <span style={{whiteSpace: "nowrap"}}>{I(r?.decidedBy)}</span> : null}
                  {r?.comment ? <span style={{color: "#3b4a5c", fontStyle: "italic", overflowWrap: "anywhere"}}>{"“"}{I(r?.comment)}{"”"}</span> : null}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </TableFrame>}
      {v.waRefPager?.show ? <Pager p={v.waRefPager} /> : null}
    </>
  );
}

// Referral tree (owner, 16 Dec 2026): a top-down org chart, from All officials to the six ranks to the picked rank's
// officials; picking one opens their wallet and referrals in a side panel, as the app's "My referrals" shows them.
type Tier = View['treeTiers'][number];
const LINE = "#e6ebf1";
const NAVY = "#0A2550";
const GAP = 14;

/** The org chart, top down: All officials, the six ranks in a row joined by a branch line, and the picked rank's
 *  officials as numbered cards under it, linked to their rank by a stub in its colour. On phones the ranks become rows
 *  branching off a line down the left, and the cards go one per row (.sa-tree-* in ConsolePage.tsx). */
function Chart({ tiers, rank, total, tools }: { tiers: readonly Tier[]; rank: Tier; total: string; tools: React.ReactNode }) {
  const cols = {display: "grid", gridTemplateColumns: "repeat(" + tiers.length + ", minmax(0, 1fr))", columnGap: GAP + "px"} as const;
  const stub = (color: string, grow = false) => <span aria-hidden="true" className={"sa-tree-stub" + (grow ? " sa-tree-link" : "")} style={{display: "block", width: "2px", height: "20px", margin: "0 auto", background: color, transition: "background-color .16s ease-out"}} />;
  const rows = rank.rows.slice(0, rank.cap);
  // The branch line runs from the first rank's centre to the last one's: half a column in from each side.
  const edge = "calc((100% - " + (tiers.length - 1) * GAP + "px) / " + tiers.length * 2 + ")";
  return (
    <div style={{padding: "8px 0 24px"}}>
      <div className="sa-tree-root" style={{display: "flex", justifyContent: "center"}}>
        <div style={{display: "inline-flex", alignItems: "baseline", gap: "10px", padding: "12px 22px", borderRadius: "14px", background: "#0A2550", color: "#fff"}}>
          <span style={{fontSize: "13px", fontWeight: "600", opacity: ".85"}}>All officials</span>
          <span style={{fontFamily: "'Rubik',sans-serif", fontSize: "22px", fontWeight: "700", fontVariantNumeric: "tabular-nums"}}>{total}</span>
        </div>
      </div>
      {stub(LINE)}
      <div style={{position: "relative"}}>
        <span aria-hidden="true" className="sa-tree-branch" style={{position: "absolute", top: "0", height: "2px", background: LINE, left: edge, right: edge}} />
        <ol aria-label="Ranks" className="sa-tree-ranks" style={{...cols, listStyle: "none", margin: "0", padding: "0"}}>
          {tiers.map((t) => (
            <li key={t.key}>
              {stub(t.on ? t.dot : LINE)}
              <button className="sa-tree-node" aria-pressed={t.on} onClick={t.show} style={{width: "100%", height: "92px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "6px", padding: "10px 10px", borderRadius: "14px", cursor: "pointer", font: "inherit", border: "1px solid " + (t.on ? t.dot : "#dfe5ec"), background: t.on ? t.tint : "#fff", opacity: t.dim ? ".45" : "1"}}>
                <span style={{fontFamily: "'Rubik',sans-serif", fontSize: "24px", fontWeight: "700", color: NAVY, lineHeight: "1", fontVariantNumeric: "tabular-nums"}}>{t.count}</span>
                {/* The whole name, centred; on a narrow screen it wraps evenly onto two lines instead of being cut. */}
                <span style={{maxWidth: "100%", fontSize: "12.5px", lineHeight: "1.3", fontWeight: "700", textAlign: "center", textWrap: "balance", color: t.on ? t.ink : "#3b4a5c"}}>{t.label}</span>
              </button>
              {t.on ? <span key={t.key}>{stub(t.dot, true)}</span> : null}
            </li>
          ))}
        </ol>
      </div>
      <section aria-label={rank.label} style={{borderTop: "1px solid " + LINE, paddingTop: "18px"}}>
        {/* Which rank this is, and what a card does. */}
        <div style={{display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", marginBottom: "14px"}}>
          <span style={{fontFamily: "'Rubik',sans-serif", fontSize: "16px", fontWeight: "700", color: "#0A2550"}}>{rank.label}</span>
          <div className="sa-tree-tools" style={{marginLeft: "auto", display: "flex", alignItems: "center", gap: "8px"}}>{tools}</div>
        </div>
        {rank.note ? <div style={{display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", padding: "8px 0", fontSize: "13px", color: "#647182"}}>{rank.note}{rank.retry ? <PillButton onClick={rank.retry}>Try again</PillButton> : null}</div> : null}
        {/* One card per official, two across, read in rows (19 Dec 2026): rank number, initials in the rank's colour,
            name with its area under it (both wrap, never cut), points in a fixed right column. The whole card is the
            button: hover darkens its border, the picked one takes the rank's colour. Cards in a row share one height. */}
        {rows.length ? <ol key={rank.key} className="sa-tree-cards" style={{listStyle: "none", margin: "0", padding: "0", display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "12px"}}>
          {rows.map((r, i) => (
            <li key={r.key} className="sa-tree-rise" style={{display: "flex", animationDelay: Math.min(i, 12) * 18 + "ms"}}>
              <button className="sa-tree-card" aria-pressed={r.on} onClick={r.pick} title={r.path ? r.name + " · " + r.path : r.name}
                aria-label={(r.n ? r.n + ". " : "") + r.name + (r.me ? " (me)" : "") + (r.place ? ", " + r.place : "") + (r.points === "—" ? ", no wallet yet" : ", " + r.points + " points") + ". Show their referrals"}
                style={{width: "100%", minHeight: "72px", display: "grid", gridTemplateColumns: "16px 40px minmax(0, 1fr) auto", alignItems: "center", gap: "12px", padding: "14px 16px 14px 12px", border: "1px solid " + (r.on ? rank.dot : "#e3e8ee"), borderRadius: "14px", cursor: "pointer", font: "inherit", textAlign: "left", background: r.on ? rank.tint : "#fff", boxShadow: r.on ? "0 0 0 1px " + rank.dot : "0 1px 2px rgba(10,37,80,.04)"}}>
                <span aria-hidden="true" style={{fontSize: "12px", fontWeight: "700", color: "#9aa6b2", textAlign: "right", fontVariantNumeric: "tabular-nums"}}>{r.n}</span>
                <span aria-hidden="true" style={{width: "40px", height: "40px", borderRadius: "50%", background: rank.tint, color: rank.ink, fontSize: "13.5px", fontWeight: "800", display: "inline-flex", alignItems: "center", justifyContent: "center", boxShadow: r.on ? "0 0 0 2px #fff" : "none"}}>{r.initials}</span>
                <span style={{minWidth: "0", display: "flex", flexDirection: "column", gap: "3px"}}>
                  <span style={{fontWeight: "700", fontSize: "14px", lineHeight: "1.3", color: "#0A2550", overflowWrap: "anywhere"}}>{r.name}{r.me ? <Tag>Me</Tag> : null}</span>
                  {r.place ? <span style={{fontSize: "12.5px", lineHeight: "1.35", color: "#647182", overflowWrap: "anywhere"}}>{r.place}</span> : null}
                </span>
                {r.points === "—"
                  ? <span style={{fontSize: "12px", color: "#647182", textAlign: "right"}}>No wallet</span>
                  : <span style={{display: "flex", flexDirection: "column", alignItems: "flex-end", lineHeight: "1.15"}}>
                      <span style={{fontFamily: "'Rubik',sans-serif", fontWeight: "700", fontSize: "16px", color: "#0A2550", fontVariantNumeric: "tabular-nums"}}>{r.points}</span>
                      <span style={{fontSize: "12px", color: "#647182", fontVariantNumeric: "tabular-nums"}}>{"points" + (r.worth ? " · " + r.worth : "")}</span>
                    </span>}
              </button>
            </li>
          ))}
        </ol> : null}
        {rank.more ? <div style={{display: "flex", justifyContent: "center", paddingTop: "14px"}}><PillButton onClick={rank.toggle}>{rank.more}</PillButton></div> : null}
      </section>
    </div>
  );
}

/** One row of the tree's filter menu: a label and a small segmented choice (four choices sit two by two). */
function TreeOpts({title, value, opts, pick}: {title: string; value: string; opts: readonly {id: string; label: string}[]; pick: (id: string) => void}) {
  return (
    <div role="radiogroup" aria-label={title} style={{display: "flex", flexDirection: "column", gap: "6px"}}>
      <span style={{fontSize: "12px", fontWeight: "700", color: "#647182"}}>{title}</span>
      <div style={{display: "grid", gridTemplateColumns: opts.length > 3 ? "1fr 1fr" : "repeat(" + opts.length + ", auto)", gap: "2px", padding: "2px", background: "#f1f4f8", borderRadius: "8px"}}>
        {opts.map((o) => {
          const on = o.id === value;
          return (
            <button key={o.id} role="radio" aria-checked={on} onClick={() => pick(o.id)} className="sa-tree-opt" style={{padding: "6px 8px", border: "none", borderRadius: "6px", background: on ? "#fff" : "transparent", boxShadow: on ? "0 1px 2px rgba(10,37,80,.12)" : "none", font: "inherit", fontSize: "12.5px", fontWeight: on ? "700" : "500", color: on ? "#0A2550" : "#3b4a5c", whiteSpace: "nowrap", cursor: "pointer"}}>{o.label}</button>
          );
        })}
      </div>
    </div>
  );
}

/** Closes the tree's filter menu on a press anywhere outside it. */
function useOutside(open: boolean, close: () => void) {
  const ref = React.useRef<HTMLDivElement>(null);
  const shut = React.useRef(close);
  shut.current = close;
  React.useEffect(() => {
    if (!open) return;
    const on = (e: PointerEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) shut.current(); };
    document.addEventListener("pointerdown", on);
    return () => document.removeEventListener("pointerdown", on);
  }, [open]);
  return ref;
}

export function ReferralTree({ v }: { v: View }) {
  const sel = v.treeSel;
  const tiers = list(v.treeTiers);
  const menuRef = useOutside(!!v.treeMenu, v.closeTreeMenu);
  return (
    <>
      <Chart tiers={tiers} rank={v.treeRank} total={v.treeTotal} tools={<>
        <SearchBox value={v.treeQ} onChange={v.onTreeQ} label="Search officials in the tree" placeholder="Search officials" />
        {/* The filter icon opens Sort and Show; a dot on it while either is changed. */}
        <div ref={menuRef} style={{position: "relative"}} onKeyDown={(e) => { if (e.key === "Escape") v.closeTreeMenu(); }}>
          <button aria-label={v.treeFiltered ? "Sort and filter (changed)" : "Sort and filter"} aria-expanded={v.treeMenu} onClick={v.toggleTreeMenu} style={{position: "relative", width: "38px", height: "38px", display: "inline-flex", alignItems: "center", justifyContent: "center", border: "1px solid " + (v.treeMenu ? "#0A2550" : "#cfd8e3"), borderRadius: "10px", background: "#fff", cursor: "pointer"}}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0A2550" strokeWidth="2" strokeLinecap="round"><path d="M4 6h16M7 12h10M10 18h4" /></svg>
            {v.treeFiltered ? <span aria-hidden="true" style={{position: "absolute", top: "6px", right: "6px", width: "7px", height: "7px", borderRadius: "50%", background: "#E8730C"}} /> : null}
          </button>
          {v.treeMenu ? (
            <div role="group" aria-label="Sort and filter" className="sa-tree-rise" style={{position: "absolute", right: "0", top: "44px", zIndex: "21", width: "264px", display: "flex", flexDirection: "column", gap: "12px", padding: "12px", background: "#fff", border: "1px solid #e6ebf1", borderRadius: "12px", boxShadow: "0 12px 28px rgba(10,37,80,.12)"}}>
              <TreeOpts title="Sort by" value={v.treeSort} opts={v.treeSortOpts} pick={v.setTreeSort} />
              <TreeOpts title="Show" value={v.treeShow} opts={v.treeShowOpts} pick={v.setTreeShow} />
              {v.treeFiltered ? <button onClick={v.clearTreeFilters} style={{alignSelf: "flex-start", padding: "0", border: "none", background: "none", font: "inherit", fontSize: "12.5px", fontWeight: "700", color: "#0D3B7A", cursor: "pointer"}}>Clear filters</button> : null}
            </div>
          ) : null}
        </div>
      </>} />
      {sel ? <SidePanel label={"Referrals of " + sel.name} close={sel.close}
        head={<>
          <div style={{display: "flex", alignItems: "center", gap: "8px"}}>
            <span aria-hidden="true" style={{width: "10px", height: "10px", borderRadius: "50%", background: sel.dot, flexShrink: "0"}} />
            <span style={{fontFamily: "'Rubik',sans-serif", fontSize: "18px", fontWeight: "700", color: "#0A2550"}}>{sel.name}</span>
          </div>
          <div style={{fontSize: "12.5px", color: "#647182", marginTop: "2px"}}>{sel.role}{sel.place ? " · " + sel.place : ""}</div>
        </>}>
        <PanelHeading>Details</PanelHeading>
        <Facts rows={list(sel.details)} />
        <PanelHeading>Wallet</PanelHeading>
        <Balance confirmed={sel.confirmed} worth={sel.worth} />
        <div style={{display: "flex", alignItems: "center", gap: "10px"}}>
          <span style={{fontSize: "12px", fontWeight: "600", color: "#647182"}}>Referral code</span>
          {sel.code
            ? <span style={{fontFamily: "'Rubik',sans-serif", fontWeight: "700", color: "#0A2550", letterSpacing: ".08em"}}>{sel.code}</span>
            : <span style={{fontSize: "13px", fontWeight: "600", color: "#b35a0e"}}>{sel.codeWaiting}</span>}
          <span style={{flex: "1"}} />
          {sel.openWallet ? <PillButton onClick={sel.openWallet}>Open wallet</PillButton> : null}
        </div>
        <PanelHeading note={sel.refsText}>{"Referrals"}{sel.refCount ? <span style={{marginLeft: "8px", color: "#647182", fontWeight: "600"}}>{sel.refCount}</span> : null}</PanelHeading>
        {sel.refsEmpty ? <div style={{border: "1px solid #eef2f6", borderRadius: "14px", padding: "28px 16px", textAlign: "center", flexShrink: "0"}}>
          <div style={{fontWeight: "700", fontSize: "14px", color: "#0A2550"}}>No referrals yet</div>
          <div style={{fontSize: "12.5px", color: "#647182", marginTop: "4px"}}>Citizens who join with their referral code show here.</div>
        </div> : null}
        {list(sel.refRows).length ? <div style={{border: "1px solid #eef2f6", borderRadius: "14px", overflow: "hidden", flexShrink: "0"}}>
          {list(sel.refRows).map((x, i) => (
            <div key={x.rowKey} style={{display: "flex", alignItems: "center", gap: "10px", padding: "10px 14px", borderTop: i ? "1px solid #f3f5f8" : "0"}}>
              <span style={{flex: "1", minWidth: "0", display: "flex", flexDirection: "column", gap: "2px"}}>
                <span style={{fontWeight: "700", color: "#0A2550", fontSize: "13px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap"}}>{x.friend}</span>
                <span style={{fontSize: "12px", color: "#647182", fontVariantNumeric: "tabular-nums"}}>{x.last4 ? x.last4 + " · " : ""}{x.joined}</span>
              </span>
              <Tone label={x.statusLabel} bg={x.sbg} color={x.scolor} />
            </div>
          ))}
        </div> : null}
      </SidePanel> : null}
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

function Entries({ v }: { v: View }) {
  const date = {display: "flex", alignItems: "center", gap: "6px", fontSize: "12.5px", color: "#647182"} as const;
  return (
    <>
      <div className="sa-bar" style={bar}>
        {v.waEntAccount ? <PillButton onClick={v.waEntAccount.clear} label={"Show every wallet, not only " + v.waEntAccount.label.slice(8)}>{v.waEntAccount.label}{" ×"}</PillButton> : null}
        <Filter name="kind" label="Kind" value={v.waEntKind} onChange={v.onWaEntKind} opts={v.waKindOpts} />
        <Filter name="status" label="Status" value={v.waEntStatus} onChange={v.onWaEntStatus} opts={v.waEntStatusOpts} />
        <label style={date}>From<input type="date" value={v.waEntFrom ?? ""} onChange={v.onWaEntFrom} style={{...ctl, minWidth: "0"}} /></label>
        <label style={date}>To<input type="date" value={v.waEntTo ?? ""} onChange={v.onWaEntTo} style={{...ctl, minWidth: "0"}} /></label>
        {v.waEntFiltered ? <PillButton onClick={v.clearEntFilters}>Clear filters</PillButton> : null}
        <span style={{flex: "1"}} />
        <PillButton onClick={v.exportEntries} busy={v.exportingEntries}>{v.exportingEntries ? "Exporting…" : "Export CSV"}</PillButton>
      </div>
      {v.waEntEmpty ? <EmptyState title={v.waEntEmptyText} hint="" icon={WALLET} retry={v.waEntRetry} /> : <TableFrame count={v.waEntCountText} minWidth="820px">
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
              <td className="sa-end" style={{...td, whiteSpace: "nowrap"}}>{I(e?.when)}</td>
              <td className="sa-first" style={td}>
                <div style={strong}>{I(e?.citizen)}{e?.official ? <Tag>Official</Tag> : null}</div>
                {e?.last4 ? <div style={sub}>{I(e?.last4)}</div> : null}
              </td>
              <td style={td}>{I(e?.kind)}</td>
              <td style={{...num, color: e?.pointsColor}}>{I(e?.points)}</td>
              <td style={td}><Tone label={e?.statusLabel} bg={e?.sbg} color={e?.scolor} /></td>
              <td className="sa-main" style={{...td, overflowWrap: "anywhere"}}>{I(e?.reason)}{e?.by ? <div style={sub}>{"by "}{I(e?.by)}</div> : null}</td>
            </tr>
          ))}
        </tbody>
      </TableFrame>}
      {v.waEntPager?.show ? <Pager p={v.waEntPager} /> : null}
    </>
  );
}
