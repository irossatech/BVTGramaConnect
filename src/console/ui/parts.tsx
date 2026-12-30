// Pieces more than one screen uses. Markup exactly as in the original template.
import React from "react";
import { I, css, list, val } from "../../shared/dc";
import type { SelView, View } from "../Console";
import type { BulkAction } from "../model";

// Select several rows and remove them at once: a tick box (with the "some" dash) and the bar shown while rows are ticked.
export const TickBox = ({on, some, onChange, label}: {on?: boolean; some?: boolean; onChange?: () => void; label: string}) => (
  <input type="checkbox" checked={!!on} onChange={onChange} aria-label={label} ref={el => { if (el) el.indeterminate = !!some; }} style={{width: "18px", height: "18px", accentColor: "#0D3B7A", cursor: "pointer", margin: "0", flexShrink: "0"}} />
);
/** Posts and Users with ticked rows (owner, 2026-11-20, laid out as the app's): select all and how many are
 *  ticked with Clear; then one button per action, each with its own count; then why some ticked rows have none. */
export const BulkBar = ({label, region, all, some, toggleAll, allLabel, busy, actions, note, clear}: {label: string; region: string; all: boolean; some: boolean; toggleAll: () => void; allLabel: string; busy: string; actions: BulkAction[]; note: string; clear: () => void}) => (
  <div role="region" aria-label={region} style={{display: "flex", flexDirection: "column", gap: "12px", padding: "14px 16px", borderRadius: "12px", background: "#e3f0fb", border: "1px solid #cfe0f3", fontSize: "13px", color: "#0A2550"}}>
    <div style={{display: "flex", alignItems: "center", gap: "12px"}}>
      <label style={{display: "flex", alignItems: "center", gap: "10px", cursor: "pointer"}}>
        <TickBox on={all} some={some} onChange={toggleAll} label={allLabel} />
        <strong style={{fontWeight: "700", fontSize: "14px"}}>{label}</strong>
      </label>
      {busy ? null : <button onClick={clear} style={{marginLeft: "auto", height: "32px", padding: "0 14px", border: "1px solid #cfd8e3", borderRadius: "999px", background: "#fff", color: "#0D3B7A", fontWeight: "700", cursor: "pointer", fontSize: "12.5px"}}>Clear selection</button>}
    </div>
    {busy ? <span aria-live="polite" style={{color: "#3b4a5c", fontWeight: "600"}}>{busy}</span> : actions.length ? <div style={{display: "flex", gap: "8px", flexWrap: "wrap"}}>
      {actions.map((a) => (
        <button key={a.label} onClick={a.onClick} style={{display: "inline-flex", alignItems: "center", gap: "8px", height: "36px", padding: "0 8px 0 16px", border: "1.5px solid " + a.border, borderRadius: "999px", background: a.bg, color: a.fg, fontWeight: "700", cursor: "pointer", fontSize: "13px"}}>
          {a.label}
          <span style={{minWidth: "22px", height: "22px", padding: "0 6px", boxSizing: "border-box", borderRadius: "999px", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "12px", background: a.bg === "#fff" ? "#eef2f6" : "rgba(255,255,255,.22)"}}>{a.count}</span>
        </button>
      ))}
    </div> : null}
    {note && !busy ? <div style={{display: "flex", gap: "8px", alignItems: "flex-start", padding: "8px 12px", borderRadius: "10px", background: "#fff", border: "1px solid #f3d9b5", color: "#7a4a0e", lineHeight: "1.45"}}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" style={{flexShrink: "0", marginTop: "1px"}}><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16.5v.5" /></svg>
      <span>{note}</span>
    </div> : null}
  </div>
);

export const SelBar = ({sel, removeLabel}: {sel?: SelView; removeLabel: string}) => sel?.count ? (
  <div role="region" aria-label="Selected rows" style={{display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap", padding: "10px 14px", borderRadius: "12px", background: "#e3f0fb", fontSize: "13px", color: "#0A2550"}}>
    <strong style={{fontWeight: "700"}}>{sel.label}</strong>
    {sel.busy ? <span aria-live="polite" style={{color: "#3b4a5c"}}>{sel.busy}</span> : <>
      <button onClick={sel.remove} style={{height: "32px", padding: "0 14px", border: "0", borderRadius: "999px", background: "#b3261e", color: "#fff", fontWeight: "700", cursor: "pointer", fontSize: "12.5px"}}>{removeLabel}</button>
      <button onClick={sel.clear} style={{height: "32px", padding: "0 14px", border: "1px solid #cfd8e3", borderRadius: "999px", background: "#fff", color: "#0D3B7A", fontWeight: "700", cursor: "pointer", fontSize: "12.5px"}}>Clear</button>
    </>}
  </div>
) : null;

/** Status filter pills (Posts, Service requests, Sponsored banners, Contact messages); a zero count is dimmed,
 *  and a pill without a count (the server sends none) shows just its label.
 *  Always one row (2026-11-20): wrapped pills left the search box centred between two rows. The group takes its
 *  natural width and grows into free space; on a narrow screen it scrolls sideways, and the toolbar puts what
 *  sits beside it (search, New post) on the next row only when there is really no room. */
export function StatusPills({ items, label }: { items?: readonly {label: string; count?: number; on: boolean; go: () => void}[]; label: string }) {
  return (
    <div role="group" aria-label={label} style={{display: "flex", gap: "8px", flexWrap: "nowrap", flex: "1 0 auto", maxWidth: "100%", minWidth: "0", overflowX: "auto", scrollbarWidth: "thin"}}>
      {list(items).map((t, i) => (
        <button key={i} onClick={t.go} aria-pressed={t.on} style={css(`flex-shrink:0;height:34px;padding:0 14px;border-radius:999px;cursor:pointer;font-size:13px;font-weight:700;display:inline-flex;align-items:center;gap:7px;white-space:nowrap;border:1px solid ${t.on ? "#0D3B7A" : "#cfd8e3"};background: ${t.on ? "#0D3B7A" : "#fff"};color: ${t.on ? "#fff" : "#3b4a5c"}`)}>
          {t.label}
          {t.count === undefined ? null : <span style={css(`font-size:12px;font-family:'Rubik',sans-serif;opacity:${t.on || t.count ? 1 : .55}`)}>{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

/** A page's sections as a switch (Services: Citizen requests / Services list; Important numbers); a count shows as a badge. */
export function SegmentTabs({ items, label }: { items?: readonly {label: string; on: boolean; go: () => void; count?: number; countLabel?: string}[]; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="sa-seg" style={{display: "inline-flex", alignSelf: "flex-start", flexWrap: "wrap", gap: "4px", padding: "4px", borderRadius: "12px", background: "#eef2f6"}}>
      {list(items).map((t, i) => (
        <button key={i} role="tab" aria-selected={t.on} onClick={t.go} style={css(`height:36px;padding:0 18px;border:0;border-radius:9px;font-weight:700;font-size:13.5px;cursor:pointer;display:inline-flex;align-items:center;gap:8px;background: ${t.on ? "#fff" : "transparent"};color: ${t.on ? "#0A2550" : "#647182"};box-shadow: ${t.on ? "0 1px 3px rgba(10,37,80,.12)" : "none"}`)}>
          {t.label}
          {t.count ? <span aria-label={t.countLabel} style={{minWidth: "20px", height: "20px", padding: "0 6px", borderRadius: "999px", fontSize: "11px", display: "inline-flex", alignItems: "center", justifyContent: "center", background: "#0D3B7A", color: "#fff", fontFamily: "'Rubik',sans-serif"}}>{t.count}</span> : null}
        </button>
      ))}
    </div>
  );
}

/** An empty list: an icon, what is (not) there, and one line on what to do. */
export function EmptyState({ title, hint, icon, retry }: { title?: string; hint?: string; icon: string; retry?: () => void }) {
  return (
    <div style={{background: "#fff", border: "1px solid #eef2f6", borderRadius: "14px", padding: "48px 24px", display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", textAlign: "center"}}>
      <span style={{width: "48px", height: "48px", borderRadius: "14px", background: "#eef4fb", color: "#0D3B7A", display: "flex", alignItems: "center", justifyContent: "center"}}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icon} /></svg>
      </span>
      <span style={{fontFamily: "'Rubik',sans-serif", fontSize: "15px", fontWeight: "700", color: "#0A2550"}}>{I(title)}</span>
      {hint ? <span style={{fontSize: "13px", color: "#647182", maxWidth: "420px", lineHeight: "1.5"}}>{I(hint)}</span> : null}
      {retry ? <PillButton onClick={retry}>Try again</PillButton> : null}
    </div>
  );
}

/** Prev / Page n of m / Next under a paged table. */
export function Pager({ p }: { p: View["usersPager"] }) {
  return (
    <div style={{display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "10px", fontSize: "13px", color: "#647182"}}>
        <button onClick={p?.prev} disabled={p?.prevOpacity !== 1} style={css(`height:30px;padding:0 12px;border:1px solid #cfd8e3;border-radius:999px;background:#fff;color:#0D3B7A;font-weight:700;cursor:pointer;font-size:12px;opacity: ${p?.prevOpacity ?? ""}`)}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{verticalAlign: "-2px", marginRight: "2px"}}><path d="M15 6l-6 6 6 6" /></svg>Prev</button>
        <span>{"Page "}{I(p?.page)}{" of "}{I(p?.pages)}</span>
        <button onClick={p?.next} disabled={p?.nextOpacity !== 1} style={css(`height:30px;padding:0 12px;border:1px solid #cfd8e3;border-radius:999px;background:#fff;color:#0D3B7A;font-weight:700;cursor:pointer;font-size:12px;opacity: ${p?.nextOpacity ?? ""}`)}>Next<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{verticalAlign: "-2px", marginLeft: "2px"}}><path d="M9 6l6 6-6 6" /></svg></button>
      </div>
  );
}

/** "All districts" and one option per district, for a district filter. */
export function DistrictOptions({ v }: { v: View }) {
  return (
    <>
      <option value="">All districts</option>
      {list(v.districtOpts).map((_o, _i1) => (
        <React.Fragment key={_i1}>
          <option value={val(_o?.id, "")}>{_o?.label}</option>
        </React.Fragment>
      ))}
    </>
  );
}

// A <select> with a search box (districts, mandals, villages). Same props and children as <select>; a list of
// SEARCH_FROM choices or fewer stays a plain <select>. onChange gets {target: {name, value}}, as from a <select>.
const SEARCH_FROM = 8;
type Opt = {value: string; label: string; disabled?: boolean};
function optionsOf(children: React.ReactNode): Opt[] {
  const out: Opt[] = [];
  const walk = (n: React.ReactNode): void => React.Children.forEach(n, (c) => {
    if (!React.isValidElement(c)) return;
    const p = c.props as {value?: unknown; children?: React.ReactNode; disabled?: boolean};
    if (c.type === "option") out.push({value: String(p.value ?? ""), label: React.Children.toArray(p.children).join(""), disabled: p.disabled});
    else if (typeof c.type === "function") walk((c.type as (q: unknown) => React.ReactNode)(c.props)); // DistrictOptions
    else walk(p.children);
  });
  walk(children);
  return out;
}
export function SearchSelect(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  const [open, setOpen] = React.useState(false);
  const [q, setQ] = React.useState("");
  const opts = optionsOf(props.children);
  if (opts.length <= SEARCH_FROM) return <select {...props} />;
  const {value, onChange, name, style = {}} = props;
  const what = String(props["aria-label"] || "").toLowerCase();
  const cur = opts.find((o) => o.value === String(value ?? ""));
  const needle = q.trim().toLowerCase();
  const shown = opts.filter((o) => !o.disabled && o.label.toLowerCase().includes(needle));
  const close = () => { setOpen(false); setQ(""); };
  const pick = (o: Opt) => {
    close();
    onChange?.({target: {name: name || "", value: o.value}, currentTarget: {name: name || "", value: o.value}} as unknown as React.ChangeEvent<HTMLSelectElement>);
  };
  return (
    <div style={{position: "relative", flex: style.flex, minWidth: style.minWidth}} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) close(); }} onKeyDown={(e) => { if (e.key === "Escape" && open) { e.stopPropagation(); close(); } }}>
      <button type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={props["aria-label"]} onClick={() => (open ? close() : setOpen(true))} style={{...style, flex: undefined, minWidth: undefined, width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", cursor: "pointer", textAlign: "left", color: "#17212e"}}>
        <span style={{overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap"}}>{cur ? cur.label : ""}</span>
        <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#3b4a5c" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" style={{flexShrink: "0"}}><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {open ? <div style={{position: "absolute", zIndex: 60, top: "calc(100% + 4px)", left: "0", minWidth: "100%", width: "max-content", maxWidth: "340px", boxSizing: "border-box", background: "#fff", border: "1px solid #cfd8e3", borderRadius: "10px", boxShadow: "0 8px 24px rgba(10,37,80,.14)", padding: "6px"}}>
        <input type="search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (shown[0]) pick(shown[0]); } }} placeholder={"Search " + what} aria-label={"Search " + what} style={{width: "100%", boxSizing: "border-box", height: "36px", padding: "0 10px", border: "1px solid #cfd8e3", borderRadius: "8px", fontSize: "13px", outlineColor: "#0D3B7A"}} />
        <div role="listbox" aria-label={props["aria-label"]} style={{maxHeight: "260px", overflowY: "auto", marginTop: "6px"}}>
          {shown.map((o, i) => (
            <button key={i} type="button" role="option" aria-selected={o === cur} onClick={() => pick(o)} style={{display: "block", width: "100%", textAlign: "left", padding: "8px 10px", border: "0", borderRadius: "6px", background: o === cur ? "#e3f0fb" : "transparent", color: "#17212e", fontSize: "13px", fontWeight: o === cur ? "700" : "400", cursor: "pointer"}}>{o.label}</button>
          ))}
          {shown.length ? null : <div style={{padding: "8px 10px", color: "#647182", fontSize: "13px"}}>No match</div>}
        </div>
      </div> : null}
    </div>
  );
}

// ---- Citizens & wallet (2026-12-12 redesign, owner-approved): one toolbar, table and panel vocabulary for its four
// tabs and two panels, in the console's existing inline styles. ----

export const ctl = {height: "38px", padding: "0 12px", border: "1px solid #cfd8e3", borderRadius: "10px", background: "#fff", fontSize: "13px", minWidth: "150px"} as const;
export const th = {padding: "12px 16px", fontWeight: "600"} as const;
export const td = {padding: "13px 16px", color: "#3b4a5c"} as const;
export const strong = {fontWeight: "700", color: "#0A2550", whiteSpace: "nowrap"} as const;
export const sub = {fontSize: "12px", color: "#647182", marginTop: "2px"} as const;
const pill = {height: "38px", padding: "0 16px", border: "1px solid #cfd8e3", borderRadius: "999px", background: "#fff", color: "#0D3B7A", fontWeight: "700", cursor: "pointer", fontSize: "13px", whiteSpace: "nowrap"} as const;

/** A search box with its magnifier. */
export const SearchBox = ({value, onChange, label, placeholder}: {value?: string; onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void; label: string; placeholder: string}) => (
  <label style={{position: "relative", flex: "1 0 220px", maxWidth: "320px", minWidth: "200px"}}>
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#647182" strokeWidth="2" strokeLinecap="round" aria-hidden="true" style={{position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)"}}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
    <input type="search" aria-label={label} value={val(value, "")} onChange={onChange} placeholder={placeholder} style={{width: "100%", boxSizing: "border-box", height: "38px", padding: "0 12px 0 34px", border: "1px solid #cfd8e3", borderRadius: "10px", fontSize: "13.5px", background: "#fff"}} />
  </label>
);

/** A filter <select> from {id, label} options. */
export const Filter = ({name, label, value, onChange, opts}: {name: string; label: string; value?: string; onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void; opts?: readonly {id: string; label: string}[]}) => (
  <select name={name} aria-label={label} value={val(value, "")} onChange={onChange} style={ctl}>
    {list(opts).map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
  </select>
);

/** A secondary pill button (Export CSV, Find, Clear filters). */
export const PillButton = ({onClick, children, busy, label}: {onClick?: () => void; children: React.ReactNode; busy?: boolean; label?: string}) => (
  <button onClick={onClick} disabled={busy} aria-label={label} style={{...pill, opacity: busy ? ".6" : "1"}}>{children}</button>
);

/** A status pill in its tone. */
export const Tone = ({label, bg, color}: {label?: string; bg?: string; color?: string}) => (
  <span style={css(`display:inline-block;padding:2px 9px;border-radius:999px;font-size:11.5px;font-weight:700;white-space:nowrap;background: ${bg ?? ""};color: ${color ?? ""}`)}>{I(label)}</span>
);

/** A small mark beside a value: Official (blue), confirmed (green, as My profile), No number / Not confirmed (orange). */
export const Tag = ({children, warn, ok, title}: {children: React.ReactNode; warn?: boolean; ok?: boolean; title?: string}) => (
  <span title={title} style={{marginLeft: "6px", padding: "1px 8px", borderRadius: "999px", fontSize: "11px", fontWeight: "700", whiteSpace: "nowrap", background: warn ? "#fff0dc" : ok ? "#e4f4df" : "#e3f0fb", color: warn ? "#b35a0e" : ok ? "#1d7a33" : "#0D3B7A"}}>{children}</span>
);

/** The white frame around a table, with the count of what it shows above it. `tight`: many columns, closer together. */
export const TableFrame = ({count, minWidth, fixed, tight, children}: {count?: string; minWidth: string; fixed?: boolean; tight?: boolean; children: React.ReactNode}) => (
  <div style={{background: "#fff", border: "1px solid #eef2f6", borderRadius: "14px", overflow: "hidden"}}>
    {count ? <div aria-live="polite" style={{padding: "10px 16px", fontSize: "12.5px", color: "#647182", borderBottom: "1px solid #eef2f6"}}>{count}</div> : null}
    <div style={{overflow: "auto"}}>
      <table className={"sa-stack" + (tight ? " sa-close" : "")} style={{width: "100%", fontSize: "13px", minWidth, borderCollapse: "collapse", tableLayout: fixed ? "fixed" : "auto"}}>{children}</table>
    </div>
  </div>
);

/** A table row that opens its panel: a click anywhere, or Enter / Space on the focused row. `GoCell` ends it. */
export const OpenRow = ({on, open, label, top, children}: {on?: boolean; open?: () => void; label: string; top?: boolean; children: React.ReactNode}) => (
  <tr onClick={open} tabIndex={0} aria-label={label} onKeyDown={(e) => { if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open?.(); } }} style={{borderTop: "1px solid #f3f5f8", cursor: "pointer", background: on ? "#f3f8fd" : "transparent", verticalAlign: top ? "top" : undefined}}>{children}</tr>
);
/** The arrow cell at the end of a row that opens. */
export const GoCell = () => <td className="sa-go" style={{padding: "12px 16px 12px 10px", width: "14px", textAlign: "right", verticalAlign: "middle"}}><span style={{display: "inline-block", verticalAlign: "-2px"}}><Chevron /></span></td>;
export const OpenButton = ({open, label}: {open?: () => void; label: string}) => (
  <button onClick={(e) => { e.stopPropagation(); open?.(); }} aria-label={label} style={{height: "30px", padding: "0 12px", border: "1px solid #cfd8e3", borderRadius: "999px", background: "#fff", color: "#0D3B7A", fontWeight: "700", cursor: "pointer", fontSize: "12px", whiteSpace: "nowrap"}}>Open</button>
);

/** Visually hidden text for a screen reader (a column with buttons only). */
export const SrOnly = ({children}: {children: React.ReactNode}) => (
  <span style={{position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)"}}>{children}</span>
);

/** A side panel: dimmed page, the sheet from the right, a header, a scrolling body and a footer. */
export function SidePanel({label, close, head, foot, children}: {label: string; close?: () => void; head: React.ReactNode; foot?: React.ReactNode; children: React.ReactNode}) {
  return (
    <>
      <div onClick={close} aria-hidden="true" style={{position: "fixed", inset: "0", background: "rgba(10,37,80,.35)", zIndex: "50"}} />
      <div role="dialog" aria-modal="true" aria-label={label} style={{position: "fixed", top: "0", right: "0", bottom: "0", width: "min(500px, 100vw)", background: "#fff", boxShadow: "-10px 0 40px rgba(0,64,126,.2)", zIndex: "51", display: "flex", flexDirection: "column", animation: "sa-slide .2s ease-out"}}>
        <div style={{display: "flex", alignItems: "center", gap: "12px", padding: "18px 24px", borderBottom: "1px solid #eef2f6"}}>
          <div style={{flex: "1", minWidth: "0"}}>{head}</div>
          <button onClick={close} aria-label="Close" style={{width: "36px", height: "36px", border: "0", borderRadius: "50%", background: "#f7f9fb", cursor: "pointer", color: "#3b4a5c", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: "0"}}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
          </button>
        </div>
        <div style={{flex: "1", overflow: "auto", padding: "20px 24px 28px", display: "flex", flexDirection: "column", gap: "12px"}}>{children}</div>
        {foot ? <div style={{padding: "14px 24px", borderTop: "1px solid #eef2f6", display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap"}}>{foot}</div> : null}
      </div>
    </>
  );
}

/** A panel section's heading, with an optional line under it and a link after the line ("See all"). */
export const PanelHeading = ({children, note, aside, link}: {children: React.ReactNode; note?: string; aside?: React.ReactNode; link?: {label: string; go: () => void} | null}) => (
  <div style={{display: "flex", flexDirection: "column", gap: "2px", marginTop: "10px"}}>
    <span style={{display: "flex", alignItems: "baseline", gap: "12px", fontFamily: "'Rubik',sans-serif", fontSize: "15px", fontWeight: "700", color: "#0A2550"}}>
      <span style={{flex: "1"}}>{children}</span>
      {aside}
    </span>
    {note ? <span style={{fontSize: "12px", color: "#647182", lineHeight: "1.45"}}>{note}{link ? <>{" "}<button type="button" onClick={link.go} style={{border: "0", background: "none", padding: "0", color: "#0D3B7A", fontSize: "12px", fontWeight: "700", cursor: "pointer", fontFamily: "inherit", textDecoration: "underline"}}>{link.label}</button></> : null}</span> : null}
  </div>
);

/** The balance: the wallet's points (no hold since 2026-12-16, lead's decision). */
export const Balance = ({confirmed, worth}: {confirmed?: string; worth?: string}) => (
  <div style={{display: "flex", flexDirection: "column", gap: "2px", padding: "16px", borderRadius: "14px", background: "#f3f8fd", border: "1px solid #e3edf8", flexShrink: "0"}}>
    <span style={{fontSize: "12px", fontWeight: "600", color: "#647182"}}>Points</span>
    <div style={{display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", columnGap: "12px", fontFamily: "'Rubik',sans-serif", fontWeight: "700", fontVariantNumeric: "tabular-nums"}}>
      <span style={{fontSize: "28px", color: "#0A2550"}}>{I(confirmed)}</span>
      {worth ? <span style={{fontSize: "20px", color: "#1d7a33"}}>{worth}</span> : null}
    </div>
  </div>
);

/** Label / value lines in one bordered box. */
export const Facts = ({rows}: {rows: readonly {label: string; value: React.ReactNode}[]}) => (
  <dl style={{margin: "0", border: "1px solid #eef2f6", borderRadius: "14px", overflow: "hidden", flexShrink: "0"}}>
    {rows.map((r, i) => (
      <div key={r.label} style={{display: "grid", gridTemplateColumns: "120px 1fr", gap: "12px", padding: "10px 14px", borderTop: i ? "1px solid #f3f5f8" : "0", alignItems: "baseline"}}>
        <dt style={{fontSize: "12px", fontWeight: "600", color: "#647182"}}>{r.label}</dt>
        <dd style={{margin: "0", fontSize: "14px", fontWeight: "600", color: "#17212e", lineHeight: "1.35", overflowWrap: "anywhere"}}>{r.value}</dd>
      </div>
    ))}
  </dl>
);

/** A list of points lines (history, referrals): what, the details under it, the points on the right. */
export const PointsList = ({rows, empty}: {rows?: readonly {rowKey?: string; label?: string; sub?: string; points?: string; color?: string}[]; empty?: string}) => (
  empty ? <div style={{fontSize: "13px", color: "#647182", padding: "4px 0"}}>{I(empty)}</div> : <div style={{border: "1px solid #eef2f6", borderRadius: "14px", overflow: "hidden", flexShrink: "0"}}>
    {list(rows).map((e, i) => (
      <div key={e?.rowKey ?? i} style={{display: "flex", alignItems: "center", gap: "10px", padding: "10px 14px", borderTop: i ? "1px solid #f3f5f8" : "0"}}>
        <span style={{flex: "1", minWidth: "0", display: "flex", flexDirection: "column", gap: "2px"}}>
          <span style={{fontWeight: "700", color: "#0A2550", fontSize: "13px"}}>{I(e?.label)}</span>
          <span style={{fontSize: "12px", color: "#647182", lineHeight: "1.4", overflowWrap: "anywhere"}}>{I(e?.sub)}</span>
        </span>
        <span style={css(`font-family:'Rubik',sans-serif;font-weight:700;font-size:14px;font-variant-numeric:tabular-nums;color: ${e?.color ?? ""}`)}>{I(e?.points)}</span>
      </div>
    ))}
  </div>
);

/** An action button in its look: primary (filled), secondary (outlined) or danger (red outline). */
export type ActLook = 'primary' | 'secondary' | 'danger' | 'go';
export const ActButton = ({label, look, go}: {label: string; look: ActLook; go?: () => void}) => {
  const s = look === 'primary' ? {bg: "#0D3B7A", fg: "#fff", bd: "#0D3B7A"} : look === 'go' ? {bg: "#1F8A3B", fg: "#fff", bd: "#1F8A3B"} : look === 'danger' ? {bg: "#fff", fg: "#b3261e", bd: "#e8b4b0"} : {bg: "#fff", fg: "#0D3B7A", bd: "#cfd8e3"};
  return <button onClick={go} style={{height: "38px", padding: "0 16px", borderRadius: "999px", fontWeight: "700", cursor: "pointer", fontSize: "13px", whiteSpace: "nowrap", background: s.bg, color: s.fg, border: "1px solid " + s.bd}}>{label}</button>;
};

// ---- The Dashboard's and Reports' panels (28 Dec 2026): plain lists in few white panels, no box per number. ----

const quiet = {fontSize: "12px", color: "#647182", lineHeight: "1.4"} as const;

/** The arrow at the end of a line or row that opens something. */
export const Chevron = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#647182" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{flexShrink: "0"}}><path d="M9 6l6 6-6 6" /></svg>;

/** One white panel: its title, a short note under it, and a link or key on the right. */
export function Panel({title, note, aside, children}: {title: string; note?: string; aside?: React.ReactNode; children: React.ReactNode}) {
  return (
    <section aria-label={title} style={{minWidth: "0", background: "#fff", border: "1px solid #eef2f6", borderRadius: "14px", padding: "20px 22px", display: "flex", flexDirection: "column", gap: "12px"}}>
      <div style={{display: "flex", flexWrap: "wrap", gap: "6px 16px", justifyContent: "space-between", alignItems: "baseline"}}>
        <span style={{flex: "1 1 200px", minWidth: "0", display: "flex", flexDirection: "column", gap: "3px"}}>
          <span style={{fontFamily: "'Rubik',sans-serif", fontSize: "16px", fontWeight: "700", color: "#0A2550"}}>{title}</span>
          {note ? <span style={quiet}>{note}</span> : null}
        </span>
        {aside}
      </div>
      {children}
    </section>
  );
}

export const PanelLink = ({go, children}: {go?: () => void; children: React.ReactNode}) => (
  <button type="button" onClick={go} style={{border: "0", background: "none", padding: "0", color: "#0D3B7A", fontSize: "13px", fontWeight: "700", cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap"}}>{children}</button>
);

/** Two panels side by side (one under the other below 900 px); alone, a panel takes the whole row. */
export const Pair = ({children}: {children: React.ReactNode}) => (
  <div className="sa-cols" style={{display: "grid", gridTemplateColumns: "repeat(" + React.Children.toArray(children).length + ",minmax(0,1fr))", gap: "20px"}}>{children}</div>
);

/** Names on the left, numbers in one straight column on the right. */
export const Numbers = ({rows}: {rows: readonly {label: string; value: string; note?: string; color?: string}[]}) => (
  <dl style={{margin: "0", display: "flex", flexDirection: "column"}}>
    {rows.map((r, i) => (
      <div key={r.label} style={{display: "flex", alignItems: "baseline", gap: "8px", padding: "9px 0", borderTop: i ? "1px solid #f3f5f8" : "0"}}>
        <dt style={{fontSize: "13px", color: "#3b4a5c"}}>{I(r.label)}</dt>
        {r.note ? <dd style={{...quiet, margin: "0"}}>{I(r.note)}</dd> : null}
        <dd style={{fontFamily: "'Rubik',sans-serif", fontWeight: "700", fontVariantNumeric: "tabular-nums", margin: "0 0 0 auto", fontSize: "15px", color: r.color || "#0A2550"}}>{I(r.value)}</dd>
      </div>
    ))}
  </dl>
);

/** A report's Export CSV button; `name` is the export that is running, if any. */
export const ExportCsv = ({v, name, go}: {v: View; name: string; go?: () => void}) => (
  <button onClick={go} disabled={!!v.exporting} aria-busy={v.exporting === name} style={{height: "32px", padding: "0 12px", border: "1px solid #cfd8e3", borderRadius: "999px", background: "#fff", color: "#0D3B7A", fontWeight: "700", cursor: v.exporting ? "not-allowed" : "pointer", opacity: v.exporting ? ".6" : "1", fontSize: "12px", flexShrink: "0", whiteSpace: "nowrap"}}>{v.exporting === name ? "Exporting…" : "Export CSV"}</button>
);

/** A place in a table, from the district down: Guntur › Tenali › **Kolakaluru** (owner, 29 Dec 2026). Data: `areaChain`. */
export function AreaChain({ place }: { place?: {up: string[]; own: string} }) {
  return <>{(place?.up || []).map((x, i) => <React.Fragment key={i}>{x}{"\u00a0\u203a "}</React.Fragment>)}<span style={{fontWeight: "700", color: "#0A2550"}}>{place?.own || "—"}</span></>;
}
