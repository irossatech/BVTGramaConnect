// Settings: rules and limits, languages, post categories, then the notification texts (Telugu and English).
import React from "react";
import { I, css, list, val } from "../../shared/dc";
import * as ds from "../ds";
import type { View } from "../Console";
import { SearchSelect } from "../ui/parts";

const card = {background: "#fff", border: "1px solid #eef2f6", borderRadius: "14px", padding: "20px 22px", display: "flex", flexDirection: "column", gap: "4px"} as const;
const title = {fontFamily: "'Rubik',sans-serif", fontSize: "16px", fontWeight: "700", color: "#0A2550", marginBottom: "6px"} as const;
const rowLine = {display: "flex", alignItems: "center", gap: "12px", padding: "12px 0", borderTop: "1px solid #f3f5f8"} as const;
// A post rule: its box and Save go under the text where there is no room beside it.
const ruleRow = {...rowLine, flexWrap: "wrap"} as const;
const controls = {display: "flex", alignItems: "center", gap: "12px", flexShrink: "0"} as const;
const name = {display: "block", fontWeight: "700", color: "#0A2550"} as const;
const help = {display: "block", fontSize: "12px", color: "#647182", marginTop: "2px", lineHeight: "1.45"} as const;
// − [number] + in one box, as the app's Settings steppers.
const stepper = {display: "inline-flex", alignItems: "stretch", height: "40px", border: "1px solid #cfd8e3", borderRadius: "10px", overflow: "hidden", background: "#fff", flexShrink: "0"} as const;
const stepBtn = {width: "36px", border: "0", background: "#f3f6fa", color: "#0D3B7A", fontSize: "18px", fontWeight: "700", lineHeight: "1", padding: "0"} as const;
const num = {width: "56px", height: "100%", padding: "0 4px", border: "0", borderLeft: "1px solid #e3e9f0", borderRight: "1px solid #e3e9f0", fontSize: "15px", fontWeight: "700", fontFamily: "'Rubik',sans-serif", textAlign: "center", outlineColor: "#0D3B7A"} as const;
const save = {height: "38px", padding: "0 16px", border: "0", borderRadius: "999px", background: "#0D3B7A", color: "#fff", fontWeight: "700", cursor: "pointer", fontSize: "13px"} as const;
const saveOff = {...save, opacity: ".45", cursor: "default"} as const;
// Edit and Delete beside each category, as on the Important numbers page's types.
const pill = (color: string) => ({height: "38px", padding: "0 16px", border: "1px solid #cfd8e3", borderRadius: "999px", background: "#fff", color, fontWeight: "700", cursor: "pointer", fontSize: "13px"}) as const;

/** An on/off switch that says what it does and whether it is on. */
function Switch({ on, onClick, label }: { on?: boolean; onClick?: () => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={!!on} aria-label={label} onClick={onClick} style={css(`flex-shrink:0;width:44px;height:26px;border-radius:13px;border:0;cursor:pointer;position:relative;transition:background .15s;background: ${on ? "#1F8A3B" : "#cfd8e3"}`)}>
      <span style={css(`position:absolute;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.2);left: ${on ? "21px" : "3px"};transition:left .15s`)} />
    </button>
  );
}

export default function Settings({ v }: { v: View }) {
  return (
    <>
      {/* Post categories and Languages on the left, Rules and limits on the right; each panel is as tall as its rows. */}
      <div className="sa-cols" style={{display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: "20px", alignItems: "start"}}>
        <div style={{display: "flex", flexDirection: "column", gap: "20px", minWidth: "0"}}>
        <section style={card} aria-labelledby="set-cats">
          <div style={{display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", marginBottom: "4px"}}>
            <span style={{display: "flex", flexDirection: "column", gap: "2px", minWidth: "0"}}>
              <span id="set-cats" style={{...title, marginBottom: "0"}}>Post categories</span>
              <span style={{fontSize: "12.5px", color: "#647182", lineHeight: "1.45"}}>Off hides it from citizens and New post. Switch off to edit or delete.</span>
            </span>
            {v.canAddCat ? <button onClick={v.addCat} style={{...save, flexShrink: "0"}}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true" style={{verticalAlign: "-2px", marginRight: "6px"}}><path d="M12 5v14M5 12h14" /></svg>Add category</button> : null}
          </div>
          {list(v.catRows).map((_c, _i1) => (
            <React.Fragment key={_i1}>
              <div className="sa-line" style={rowLine}>
                <div className="sc-host-x" style={{width: "36px", height: "36px", flexShrink: "0", opacity: _c?.on ? "1" : ".45"}}><ds.IconBadge category={_c?.icon} {...v.badge36} icon={_c?.iconUrl ? <img alt="" src={_c.iconUrl} style={{width: "100%", height: "100%", objectFit: "cover"}} /> : undefined} /></div>
                <span style={{flex: "1", minWidth: "0"}}>
                  <span style={{display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap"}}>
                    <span style={{fontWeight: "700", color: _c?.on ? "#0A2550" : "#647182"}}>{I(_c?.en)}</span>
                    {_c?.on ? null : <span style={{padding: "1px 8px", borderRadius: "999px", fontSize: "11px", fontWeight: "700", background: "#eef2f6", color: "#3b4a5c"}}>Hidden</span>}
                  </span>
                  <span style={help}><span lang="te">{I(_c?.te)}</span>{" · "}{I(_c?.count)}{_c?.count === 1 ? " post" : " posts"}</span>
                </span>
                {_c?.canManage ? <span className="sa-line-acts" style={{display: "flex", gap: "6px", flexShrink: "0"}}>
                    <button type="button" onClick={_c?.edit} disabled={!_c?.canChange} aria-label={"Edit " + (_c?.en || "")} title={_c?.canChange ? undefined : "Switch the category off to edit it"} style={{...pill("#0D3B7A"), opacity: _c?.canChange ? 1 : .45, cursor: _c?.canChange ? "pointer" : "not-allowed"}}>Edit</button>
                    <button type="button" onClick={_c?.del} disabled={!_c?.canChange} aria-label={"Delete " + (_c?.en || "")} title={_c?.canChange ? undefined : "Switch the category off to delete it"} style={{...pill("#b3261e"), opacity: _c?.canChange ? 1 : .45, cursor: _c?.canChange ? "pointer" : "not-allowed"}}>Delete</button>
                  </span> : null}
                <Switch on={_c?.on} onClick={_c?.toggle} label={"Show the " + (_c?.en || "") + " category"} />
              </div>
            </React.Fragment>
          ))}
        </section>
          <section style={card} aria-labelledby="set-langs">
            <span id="set-langs" style={title}>Languages</span>
            {list(v.langRows).map((_l, _i1) => (
              <React.Fragment key={_i1}>
                <div style={rowLine}>
                  <span style={{flex: "1", minWidth: "0"}}>
                    <span style={name}>{I(_l?.name)}</span>
                    <span style={help}>{I(_l?.sub)}</span>
                  </span>
                  {_l?.locked
                    ? <span style={{padding: "3px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: "700", background: "#e4f4df", color: "#1d7a33", whiteSpace: "nowrap"}}>Always on</span>
                    : <Switch on={_l?.on} onClick={_l?.toggle} label={"Offer " + (_l?.id === "en" ? "English" : "this language")} />}
                </div>
              </React.Fragment>
            ))}
          </section>
        </div>
          <section style={card} aria-labelledby="set-rules">
            <span id="set-rules" style={title}>Rules and limits</span>
            <div style={ruleRow}>
              <label htmlFor="set-limit" style={{flex: "1 1 140px"}}>
                <span style={name}>Review time limit</span>
                <span style={help}>A post waiting longer is sent up to the next level of admins (Escalated).</span>
                <span id="set-limit-range" style={{...help, fontWeight: "700", ...(v.escBad ? {color: "#b3261e"} : {})}}>{v.escBad ? "Enter a number from 6 to 168 hours" : "6 to 168 hours"}</span>
              </label>
              <span style={controls}>
                <span style={stepper}>
                  <button type="button" onClick={v.escLess} disabled={!v.canEscLess} aria-label="6 hours less" style={{...stepBtn, opacity: v.canEscLess ? "1" : ".35", cursor: v.canEscLess ? "pointer" : "default"}}>−</button>
                  <input id="set-limit" type="text" inputMode="numeric" value={val<number | "">(v.settings?.escalation, "")} onChange={v.onEscalation} aria-describedby="set-limit-range" aria-invalid={v.escBad} style={num} />
                  <button type="button" onClick={v.escMore} disabled={!v.canEscMore} aria-label="6 hours more" style={{...stepBtn, opacity: v.canEscMore ? "1" : ".35", cursor: v.canEscMore ? "pointer" : "default"}}>+</button>
                </span>
                <span style={{color: "#3b4a5c", fontSize: "13px", width: "50px"}}>hours</span>
                <button onClick={v.saveSettings} disabled={v.escBad} aria-label="Save the review time limit" style={v.escBad ? saveOff : save}>Save</button>
              </span>
            </div>
            <div style={ruleRow}>
              <label htmlFor="set-citizen" style={{flex: "1 1 140px"}}>
                <span style={name}>Citizen posts per day</span>
                <span style={help}>Per phone, in 24 hours. 0 means no limit.</span>
              </label>
              <span style={controls}>
                <span style={stepper}>
                  <button type="button" onClick={v.citLess} disabled={!v.canCitLess} aria-label="One post less" style={{...stepBtn, opacity: v.canCitLess ? "1" : ".35", cursor: v.canCitLess ? "pointer" : "default"}}>−</button>
                  <input id="set-citizen" type="text" inputMode="numeric" value={val(v.settings?.citizenPerDay, "")} onChange={v.onCitizenPerDay} style={num} />
                  <button type="button" onClick={v.citMore} disabled={!v.canCitMore} aria-label="One post more" style={{...stepBtn, opacity: v.canCitMore ? "1" : ".35", cursor: v.canCitMore ? "pointer" : "default"}}>+</button>
                </span>
                <span style={{color: "#3b4a5c", fontSize: "13px", width: "50px"}}>{v.settings?.citizenPerDay === "" ? "" : Number(v.settings?.citizenPerDay) === 0 ? "none" : "a day"}</span>
                <button onClick={v.saveCitizenPerDay} disabled={v.citBad} aria-label="Save citizen posts per day" style={v.citBad ? saveOff : save}>Save</button>
              </span>
            </div>
            <div style={ruleRow}>
              <label htmlFor="set-requests" style={{flex: "1 1 140px"}}>
                <span style={name}>Service requests per day</span>
                <span style={help}>Per phone, in 24 hours. Cancelled requests count too. Products have the same limit, counted separately. 0 means no limit.</span>
              </label>
              <span style={controls}>
                <span style={stepper}>
                  <button type="button" onClick={v.srLess} disabled={!v.canSrLess} aria-label="One request less" style={{...stepBtn, opacity: v.canSrLess ? "1" : ".35", cursor: v.canSrLess ? "pointer" : "default"}}>−</button>
                  <input id="set-requests" type="text" inputMode="numeric" value={val(v.settings?.srPerDay, "")} onChange={v.onSrPerDay} style={num} />
                  <button type="button" onClick={v.srMore} disabled={!v.canSrMore} aria-label="One request more" style={{...stepBtn, opacity: v.canSrMore ? "1" : ".35", cursor: v.canSrMore ? "pointer" : "default"}}>+</button>
                </span>
                <span style={{color: "#3b4a5c", fontSize: "13px", width: "50px"}}>{v.settings?.srPerDay === "" ? "" : Number(v.settings?.srPerDay) === 0 ? "none" : "a day"}</span>
                <button onClick={v.saveSrPerDay} disabled={v.srBad} aria-label="Save service requests per day" style={v.srBad ? saveOff : save}>Save</button>
              </span>
            </div>
            <div style={ruleRow}>
              <label htmlFor="set-ads" style={{flex: "1 1 140px"}}>
                <span style={name}>Banners per village</span>
                <span style={help}>How many banners a citizen’s Home shows, newest first. 0 means no limit.</span>
              </label>
              <span style={controls}>
                <span style={stepper}>
                  <button type="button" onClick={v.adsLess} disabled={!v.canAdsLess} aria-label="One banner less" style={{...stepBtn, opacity: v.canAdsLess ? "1" : ".35", cursor: v.canAdsLess ? "pointer" : "default"}}>−</button>
                  <input id="set-ads" type="text" inputMode="numeric" value={val(v.settings?.adsLimit, "")} onChange={v.onAdsLimit} style={num} />
                  <button type="button" onClick={v.adsMore} disabled={!v.canAdsMore} aria-label="One banner more" style={{...stepBtn, opacity: v.canAdsMore ? "1" : ".35", cursor: v.canAdsMore ? "pointer" : "default"}}>+</button>
                </span>
                <span style={{color: "#3b4a5c", fontSize: "13px", width: "50px"}}>{v.settings?.adsLimit === "" ? "" : Number(v.settings?.adsLimit) === 0 ? "none" : "max"}</span>
                <button onClick={v.saveAdsLimit} disabled={v.adsBad} aria-label="Save banners per village" style={v.adsBad ? saveOff : save}>Save</button>
              </span>
            </div>
            <div style={ruleRow}>
              <label htmlFor="set-view" style={{flex: "1 1 140px"}}>
                <span style={name}>A video view counts after</span>
                <span style={help}>Seconds a video must play to count as seen. Pictures count at once. Once per phone.</span>
                <span id="set-view-range" style={{...help, fontWeight: "700", color: v.viewBad ? "#b3261e" : help.color}}>{I(v.viewRange)}</span>
              </label>
              <span style={controls}>
                <span style={stepper}>
                  <button type="button" onClick={v.viewLess} disabled={!v.canViewLess} aria-label="One second less" style={{...stepBtn, opacity: v.canViewLess ? "1" : ".35", cursor: v.canViewLess ? "pointer" : "default"}}>−</button>
                  <input id="set-view" type="text" inputMode="numeric" value={val(v.viewSecs, "")} onChange={v.onViewSecs} aria-describedby="set-view-range" aria-invalid={v.viewBad} style={num} />
                  <button type="button" onClick={v.viewMore} disabled={!v.canViewMore} aria-label="One second more" style={{...stepBtn, opacity: v.canViewMore ? "1" : ".35", cursor: v.canViewMore ? "pointer" : "default"}}>+</button>
                </span>
                <span style={{color: "#3b4a5c", fontSize: "13px", width: "50px"}}>seconds</span>
                <button onClick={v.saveViewSecs} disabled={v.viewBad} aria-label="Save video view seconds" style={{...save, opacity: v.viewBad ? ".45" : "1", cursor: v.viewBad ? "default" : "pointer"}}>Save</button>
              </span>
            </div>
          </section>
      </div>
      {v.walletShow ? <section style={card} aria-labelledby="set-wallet">
          <div style={{display: "flex", alignItems: "center", gap: "12px"}}>
            <span id="set-wallet" style={{...title, flex: "1", marginBottom: "0"}}>Citizen wallet</span>
            <span style={{fontSize: "13px", color: "#3b4a5c"}}>{v.walletOn ? "On" : "Off"}</span>
            <Switch on={v.walletOn} onClick={v.toggleWallet} label="Citizen wallet on" />
          </div>
          <span style={{...help, marginTop: "0", marginBottom: "6px"}}>While off, the wallet is hidden in the app and on the website. Phones update within 5 minutes.</span>
          {v.walletCost ? <span style={{alignSelf: "flex-start", padding: "8px 12px", borderRadius: "10px", background: "#f7f9fb", fontSize: "13px", fontWeight: "600", color: "#0A2550", fontVariantNumeric: "tabular-nums"}}>{I(v.walletCost)}</span> : null}
          <div style={{...rowLine, flexDirection: "column", alignItems: "stretch", gap: "8px"}}>
            <span style={name}>Pilot mandals <span style={{fontWeight: "400", color: "#647182"}}>(empty = everywhere)</span></span>
            <div style={{display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center"}}>
              {v.walletPilotEmpty ? <span style={{fontSize: "13px", color: "#647182"}}>Everywhere</span> : null}
              {list(v.walletPilot).map((_m, _i1) => (
                <React.Fragment key={_i1}>
                  <span style={{display: "inline-flex", alignItems: "center", gap: "6px", height: "30px", padding: "0 6px 0 12px", borderRadius: "999px", background: "#eef4fb", color: "#0D3B7A", fontSize: "12.5px", fontWeight: "700"}}>
                    {I(_m.label)}
                    <button type="button" onClick={_m.remove} aria-label={"Remove " + _m.label} style={{width: "22px", height: "22px", border: "0", borderRadius: "50%", background: "transparent", color: "#0D3B7A", cursor: "pointer", fontSize: "14px", lineHeight: "1"}}>✕</button>
                  </span>
                </React.Fragment>
              ))}
              <SearchSelect name="walletPick" aria-label="Add a pilot mandal" value={val(v.walletPick, "")} onChange={v.onWalletPick} style={{height: "34px", padding: "0 12px", border: "1px solid #cfd8e3", borderRadius: "10px", background: "#fff", fontSize: "13px", minWidth: "180px"}}>
                {list(v.walletPickOpts).map((_o, _i1) => (
                  <React.Fragment key={_i1}>
                    <option value={_o.id}>{_o.label}</option>
                  </React.Fragment>
                ))}
              </SearchSelect>
            </div>
            {v.walletErrPilot ? <span style={{fontSize: "12px", color: "#b3261e"}}>{I(v.walletErrPilot)}</span> : null}
          </div>
          <div style={{...rowLine, flexWrap: "wrap"}}>
            <label htmlFor="set-w-perRupee" style={{flex: "1 1 240px", minWidth: "0"}}>
              <span style={name}>Value of points</span>
              <span style={help}>{I(v.walletRate?.help)}</span>
              {v.walletRate?.err ? <span style={{...help, color: "#b3261e"}}>{I(v.walletRate.err)}</span> : null}
            </label>
            <span style={{display: "inline-flex", alignItems: "center", gap: "10px", fontFamily: "'Rubik',sans-serif", fontSize: "16px", fontWeight: "700", color: "#0A2550"}}>
              ₹1 =
              <input id="set-w-perRupee" type="text" inputMode="numeric" value={val<number | "">(v.walletRate?.value, "")} onChange={v.walletRate?.onChange} style={{...num, width: "80px", height: "40px", border: "1px solid " + (v.walletRate?.err ? "#b3261e" : "#cfd8e3"), borderRadius: "10px"}} />
              points
            </span>
          </div>
          {list(v.walletGroups).map((_g) => (
          <div key={_g.title} role="group" aria-label={_g.title} style={{borderTop: "1px solid #f3f5f8", paddingTop: "16px", marginTop: "4px"}}>
          <span style={{...name, fontSize: "15px"}}>{I(_g.title)}</span>
          <span style={{...help, marginBottom: "8px"}}>{I(_g.note)}</span>
          <div className="sa-cols" style={{display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: "28px"}}>
            {list(_g.nums).map((_n, _i1) => (
              <React.Fragment key={_i1}>
                <div style={rowLine}>
                  <label htmlFor={_n.id} style={{flex: "1", minWidth: "0"}}>
                    <span style={name}>{I(_n.label)}</span>
                    <span style={help}>{I(_n.help)}</span>
                    {_n.err ? <span style={{...help, color: "#b3261e"}}>{I(_n.err)}</span> : null}
                  </label>
                  <input id={_n.id} type="text" inputMode="numeric" value={val<number | "">(_n.value, "")} onChange={_n.onChange} style={{...num, width: "80px", height: "40px", border: "1px solid " + (_n.err ? "#b3261e" : "#cfd8e3"), borderRadius: "10px"}} />
                </div>
              </React.Fragment>
            ))}
          </div>
          </div>
          ))}
          <div style={{...rowLine, flexDirection: "column", alignItems: "stretch", gap: "10px"}}>
            <div style={{display: "flex", alignItems: "center", gap: "12px"}}>
              <span style={{...name, flex: "1"}}>Stay-active bonus</span>
              <span style={{fontSize: "13px", color: "#3b4a5c"}}>{v.stayOn ? "On" : "Paused"}</span>
              <Switch on={v.stayOn} onClick={v.toggleStay} label="Stay-active bonus on" />
            </div>
            <span style={{...help, marginTop: "-6px"}}>Extra points for every citizen for the days they use the app since sign-up. Days still count while paused.</span>
            <div role="table" aria-label="Bonus steps" style={{display: "flex", flexDirection: "column", border: "1px solid #eef2f6", borderRadius: "10px"}}>
              {v.stayEmpty ? <span style={{fontSize: "13px", color: "#647182", padding: "12px"}}>No steps</span> : null}
              {list(v.stayRows).map((_r, _i1) => (
                <React.Fragment key={_i1}>
                  <div role="row" className="sa-line" style={{display: "flex", alignItems: "center", gap: "12px", padding: "8px 12px", borderTop: _i1 ? "1px solid #f3f5f8" : "0"}}>
                    <span role="cell" style={{flex: "1", minWidth: "0", fontSize: "13.5px", fontWeight: "700", color: "#0A2550"}}>{I(_r.label)}</span>
                    <span role="cell" className="sa-line-acts" style={{fontSize: "12px", color: "#647182", width: "96px", textAlign: "right"}}>{I(_r.reached)}</span>
                    <span role="cell" style={{display: "inline-flex", alignItems: "center", gap: "6px"}}>
                      <input type="text" inputMode="numeric" aria-label={"Points for " + _r.label} value={val<number | "">(_r.points, "")} onChange={_r.onPoints} style={{...num, width: "80px", height: "34px", border: "1px solid " + (_r.bad ? "#b3261e" : "#cfd8e3"), borderRadius: "10px"}} />
                      <span style={{fontSize: "12px", color: "#647182"}}>points</span>
                    </span>
                    <button type="button" onClick={_r.remove} aria-label={"Remove the " + _r.label + " step"} style={{width: "28px", height: "28px", border: "0", borderRadius: "50%", background: "transparent", color: "#0D3B7A", cursor: "pointer", fontSize: "14px", lineHeight: "1"}}>✕</button>
                  </div>
                </React.Fragment>
              ))}
            </div>
            {v.stayErrSteps ? <span style={{...help, color: "#b3261e"}}>{I(v.stayErrSteps)}</span> : null}
            <span style={{display: "inline-flex", alignItems: "center", gap: "6px", flexWrap: "wrap"}}>
              <input id="set-stay-add" type="text" inputMode="numeric" placeholder="Days" aria-label="Add a step, in active days" value={val(v.stayAdd, "")} onChange={v.onStayAdd} onKeyDown={(e) => { if (e.key === "Enter") v.addStayStep(); }} style={{width: "72px", height: "32px", padding: "0 10px", border: "1px solid " + (v.stayAddBad ? "#b3261e" : "#cfd8e3"), borderRadius: "10px", fontSize: "13px"}} />
              <button type="button" onClick={v.addStayStep} disabled={!v.stayAdd || v.stayAddBad || v.stayMultBad} style={{...pill("#0D3B7A"), opacity: !v.stayAdd || v.stayAddBad || v.stayMultBad ? ".45" : "1"}}>Add step</button>
              {v.stayAddHint ? <span aria-live="polite" style={{fontSize: "12px", color: v.stayAddBad ? "#b3261e" : "#647182"}}>{I(v.stayAddHint)}</span> : null}
            </span>
            <div className="sa-cols" style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 28px"}}>
              <div style={{display: "flex", alignItems: "center", gap: "12px"}}>
                <label htmlFor="set-stay-mult" style={{flex: "1", minWidth: "0"}}>
                  <span style={name}>Multiplier</span>
                  <span style={help}>For Fill points: each step = the one before × this. 1–5.</span>
                  {v.stayErrMult ? <span aria-live="polite" style={{...help, color: "#b3261e"}}>{I(v.stayErrMult)}</span> : null}
                </label>
                <input id="set-stay-mult" type="text" inputMode="decimal" value={val(v.stayMult, "")} onChange={v.onStayMult} style={{...num, width: "80px", height: "40px", border: "1px solid " + (v.stayErrMult ? "#b3261e" : "#cfd8e3"), borderRadius: "10px"}} />
              </div>
              <div style={{display: "flex", alignItems: "center", gap: "12px"}}>
                <label htmlFor="set-stay-max" style={{flex: "1", minWidth: "0"}}>
                  <span style={name}>Most points per step</span>
                  <span style={help}>Cap for Fill points. 0 = no cap.</span>
                  {v.stayErrMax ? <span style={{...help, color: "#b3261e"}}>{I(v.stayErrMax)}</span> : null}
                </label>
                <input id="set-stay-max" type="text" inputMode="numeric" value={val<number | "">(v.stayMax, "")} onChange={v.onStayMax} style={{...num, width: "80px", height: "40px", border: "1px solid " + (v.stayErrMax ? "#b3261e" : "#cfd8e3"), borderRadius: "10px"}} />
              </div>
            </div>
            <div style={{display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap", fontSize: "13px", color: "#0A2550", background: "#f6f9fc", borderRadius: "10px", padding: "10px 12px", lineHeight: "1.5"}}>
              <span style={{flex: "1", minWidth: "200px"}}>{I(v.stayCost)}{v.stayPaidMonth ? <span style={{display: "block", color: "#647182", fontSize: "12px"}}>{I(v.stayPaidMonth)}</span> : null}</span>
              <button type="button" onClick={v.fillStay} disabled={v.stayEmpty || v.stayMultBad} style={{...pill("#0D3B7A"), opacity: v.stayEmpty || v.stayMultBad ? ".45" : "1"}}>{I(v.fillLabel)}</button>
            </div>
          </div>
          <div style={{display: "flex", justifyContent: "flex-end", marginTop: "8px"}}>
            <button onClick={v.saveWallet} style={save}>Save wallet settings</button>
          </div>
        </section> : null}
      <section style={card} aria-labelledby="set-texts">
        <span id="set-texts" style={title}>Notification texts</span>
        <span style={{fontSize: "12.5px", color: "#647182", marginTop: "-4px", marginBottom: "4px"}}>The text phones show for each notification. Each person gets it in their own language.</span>
        {!list(v.templates).length ? <p style={{margin: "8px 0 0", fontSize: "13px", lineHeight: "1.5", color: "#647182"}}>No notification texts yet.</p> : <>
          <div className="sa-cols-head" style={{display: "grid", gridTemplateColumns: "200px 1fr 1fr 64px", gap: "16px", padding: "10px 0 6px", fontSize: "12px", fontWeight: "600", color: "#647182"}}>
            <span>Notification</span><span>Telugu</span><span>English</span><span />
          </div>
          {list(v.templates).map((_tp, _i1) => (
            <React.Fragment key={_i1}>
              <div className="sa-cols" style={{display: "grid", gridTemplateColumns: "200px 1fr 1fr 64px", gap: "6px 16px", alignItems: "center", padding: "12px 0", borderTop: "1px solid #f3f5f8"}}>
                <span>
                  <span style={name}>{I(_tp?.name)}</span>
                  <span style={help}>{I(_tp?.channel)}</span>
                </span>
                <span lang="te" style={{fontSize: "13px", color: "#3b4a5c", lineHeight: "1.5"}}>{I(_tp?.te)}</span>
                <span style={{fontSize: "13px", color: "#3b4a5c", lineHeight: "1.5"}}>{I(_tp?.en)}</span>
                <button onClick={_tp?.edit} aria-label={"Edit " + (_tp?.name || "")} style={{height: "32px", padding: "0 14px", border: "1px solid #cfd8e3", borderRadius: "999px", background: "#fff", color: "#0D3B7A", fontWeight: "700", cursor: "pointer", fontSize: "12px", justifySelf: "end"}}>Edit</button>
              </div>
            </React.Fragment>
          ))}
        </>}
      </section>
    </>
  );
}
