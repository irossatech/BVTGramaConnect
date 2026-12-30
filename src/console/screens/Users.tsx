// Users: status pills and Add user, filters and search, then the table and its pager. A row opens the official.
import React from "react";
import { I, css, list, val } from "../../shared/dc";
import type { View } from "../Console";
import { Pager, DistrictOptions, EmptyState, StatusPills, SearchSelect, TickBox, BulkBar, OpenRow, GoCell, AreaChain } from "../ui/parts";

export default function Users({ v }: { v: View }) {
  return (
    <>
      {/* Status pills and Add user; role, district and search on the row below. */}
      <div className="sa-bar" style={{display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap"}}>
        <StatusPills items={v.userTabs} label="Filter users by status" />
        {v.canAddUser ? <button onClick={v.openAddUser} style={{flexShrink: "0", whiteSpace: "nowrap", height: "40px", padding: "0 18px", border: "0", borderRadius: "999px", background: "#0D3B7A", color: "#fff", fontWeight: "700", cursor: "pointer", fontSize: "13px"}}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true" style={{verticalAlign: "-2px", marginRight: "6px"}}><path d="M12 5v14M5 12h14" /></svg>Add user</button> : null}
      </div>
      <div className="sa-bar" style={{display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap"}}>
        <label style={{position: "relative", flex: "0 1 280px", minWidth: "200px"}}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#647182" strokeWidth="2" strokeLinecap="round" aria-hidden="true" style={{position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)"}}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <input type="search" name="q" aria-label="Search name or mobile" value={val(v.uf?.q, "")} onChange={v.onUF} placeholder="Search name or mobile" style={{width: "100%", boxSizing: "border-box", height: "38px", padding: "0 12px 0 34px", border: "1px solid #cfd8e3", borderRadius: "10px", fontSize: "13.5px", background: "#fff"}} />
        </label>
        <select name="role" aria-label="Role" value={val(v.uf?.role, "")} onChange={v.onUF} style={{height: "38px", padding: "0 12px", border: "1px solid #cfd8e3", borderRadius: "10px", background: "#fff", fontSize: "13px", minWidth: "160px"}}>
          <option value="">All roles</option>
          {/* Super Admins only to those who manage them (accounts.manage_super_admin), as the app's role filter. */}
          {v.ufSuper ? <option value="super">Super Admin</option> : null}
          <option value="district">District Admin</option>
          <option value="mandal">Mandal Admin</option>
          <option value="village">Village Admin</option>
          <option value="panchayat">Panchayat Member</option>
          <option value="distributor">Distributor</option>
        </select>
        <SearchSelect name="district" aria-label="District" value={val(v.uf?.district, "")} onChange={v.onUF} style={{height: "38px", padding: "0 12px", border: "1px solid #cfd8e3", borderRadius: "10px", background: "#fff", fontSize: "13px", minWidth: "160px"}}>
          <DistrictOptions v={v} />
        </SearchSelect>
        <span style={{marginLeft: "auto", fontSize: "13px", color: "#647182", whiteSpace: "nowrap"}}>{I(v.userCount)}{v.userCount === 1 ? " user" : " users"}</span>
      </div>
      {/* Ticked users: Block / Unblock them at once (owner, 2026-11-20); same bar as the Posts page. */}
      {v.userSel?.count ? <BulkBar region="Selected users" label={v.userSel.label} all={v.userSel.all} some={v.userSel.some} toggleAll={v.userSel.toggleAll} allLabel="Select all users on this page" busy={v.userSel.busy} actions={v.userSel.actions} note={v.userSel.note} clear={v.userSel.clear} /> : null}
      {v.userEmpty ? <EmptyState title={v.userEmptyText} hint={v.userEmptyHint} icon="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /> : <div style={{background: "#fff", border: "1px solid #eef2f6", borderRadius: "14px", overflow: "auto"}}>
        <table className="sa-stack" style={{width: "100%", fontSize: "13px", minWidth: "820px"}}>
          <thead>
            <tr style={{background: "#f7f9fb", color: "#647182", textAlign: "left", fontSize: "12px"}}>
              <th style={{padding: "12px 0 12px 16px", width: "34px"}}>{v.userSel?.show ? <TickBox on={v.userSel?.all} some={v.userSel?.some} onChange={v.userSel?.toggleAll} label="Select all users on this page" /> : null}</th>
              <th style={{padding: "12px 16px", fontWeight: "600"}}>Name</th>
              <th style={{padding: "12px 16px", fontWeight: "600"}}>Role</th>
              <th style={{padding: "12px 16px", fontWeight: "600"}}>Area</th>
              <th style={{padding: "12px 16px", fontWeight: "600"}}>Mobile</th>
              <th style={{padding: "12px 16px", fontWeight: "600"}}>Last login</th>
              <th style={{padding: "12px 0 12px 16px", width: "80px"}}><span className="sa-sr" style={{position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)"}}>Actions</span></th>
              <th style={{width: "14px"}} />
            </tr>
          </thead>
          <tbody>
            {list(v.userRows).map((_u, _i1) => (
              <React.Fragment key={_u?.rowKey ?? _i1}>
                <OpenRow open={_u?.view} label={"Open " + (_u?.name || "user")}>
                  {/* Ticking a box or blocking must not open the panel too. */}
                  <td className="sa-tick" onClick={(e) => e.stopPropagation()} style={{padding: "10px 0 10px 16px", width: "34px", cursor: "default"}}>{_u?.selectable ? <TickBox on={_u?.sel} onChange={_u?.toggleSel} label={"Select " + (_u?.name || "user")} /> : null}</td>
                  <td className="sa-main" style={{padding: "10px 16px"}}>
                    <div style={{display: "flex", alignItems: "center", gap: "10px"}}>
                      <span style={css(`width:34px;height:34px;flex-shrink:0;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-family:'Rubik',sans-serif;font-size:13px;opacity:${_u?.blocked ? .5 : 1};background: ${_u?.bg ?? ""}`)}>{I(_u?.initial)}</span>
                      <span style={{minWidth: "0"}}>
                        <span style={{display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap"}}>
                          <span style={{fontWeight: "700", color: _u?.blocked ? "#647182" : "#0A2550"}}>{I(_u?.name)}</span>
                          {_u?.blocked ? <span style={{padding: "1px 8px", borderRadius: "999px", fontSize: "11px", fontWeight: "700", background: "#fde7e5", color: "#b3261e"}}>Blocked</span> : null}
                        </span>
                        <span style={{display: "block", fontSize: "12px", color: "#647182"}}>{I(_u?.te)}</span>
                      </span>
                    </div>
                  </td>
                  <td style={{padding: "12px 16px"}}>
                    <span style={css(`padding:3px 10px;border-radius:999px;font-size:12px;font-weight:700;white-space:nowrap;background: ${_u?.rbg ?? ""};color: ${_u?.rcolor ?? ""}`)}>{I(_u?.roleLabel)}</span>
                  </td>
                  <td className="sa-mid" style={{padding: "12px 16px", color: "#647182", lineHeight: "1.5"}}>
                    <AreaChain place={_u?.place} />
                  </td>
                  <td className="sa-later" style={{padding: "12px 16px", color: "#3b4a5c", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap"}}>{I(_u?.mobile)}</td>
                  <td className="sa-later" data-l="Last login" style={{padding: "12px 16px", color: _u?.never ? "#b35a0e" : "#647182", fontWeight: _u?.never ? "700" : "400", whiteSpace: "nowrap"}}>
                    {I(_u?.lastLogin)}
                    {_u?.locked ? <span style={{display: "block", marginTop: "3px", width: "fit-content", padding: "1px 8px", borderRadius: "999px", fontSize: "11px", fontWeight: "700", background: "#fde7e5", color: "#b3261e"}}>Locked out</span> : null}
                  </td>
                  <td className="sa-acts" style={{padding: "10px 0 10px 16px", textAlign: "right"}}>{_u?.canToggle ? <button onClick={(e) => { e.stopPropagation(); _u.toggle(); }} aria-label={(_u?.toggleLabel || "") + " " + (_u?.name || "")} style={css(`height:30px;padding:0 12px;border:1px solid #cfd8e3;border-radius:999px;background:#fff;font-weight:700;cursor:pointer;font-size:12px;white-space:nowrap;color: ${_u?.tcolor ?? ""}`)}>{I(_u?.toggleLabel)}</button> : null}</td>
                  <GoCell />
                </OpenRow>
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>}
      {v.usersPager?.show ? <Pager p={v.usersPager} /> : null}
    </>
  );
}
