// "Delete my wallet account" (/delete-account/, BVTGC-142; mockup website.html frame 2): the deletion page given to
// Google Play. Step 1: the email or mobile number and Send code. Step 2: the emailed code, the warning, "I understand"
// and Delete. Step 3: done. It always says "If this is registered, we sent a code", so it never tells who is
// registered. Built from the Contact page's form card and fields.
import { I, val } from "../../shared/dc";
import type { View } from "../Site";
import { blue, card, display, ink, radius, red, sec, split, ui } from "../ui/theme";
import { doneTick } from "../ui/parts";

export default function DeleteAccount({ v }: { v: View }) {
  const { fs, wrap, h1, kicker, lead, body, small, pillDark, pillLight, textBtn, field, label } = ui(v);
  const d = v.del;
  const note = (warn: boolean) => ({padding: "12px 14px", borderRadius: radius.sm, fontSize: fs.base, lineHeight: "1.55", fontWeight: "600", background: warn ? "#fde8e6" : "#e3f0fb", color: warn ? red : blue});
  const box = {...field, ...(d?.err ? {borderColor: red, outlineColor: red} : null)};
  const aria = {"aria-invalid": !!d?.err, "aria-describedby": d?.err ? "err-del" : undefined};
  const err = d?.err ? <div id="err-del" role="alert" style={{display: "flex", flexDirection: "column", gap: "8px", fontSize: fs.sm, lineHeight: "1.45", color: red, fontWeight: "600"}}>
      {I(d?.err)}
      {d?.expired ? <button onClick={v.delResend} style={{...textBtn, color: red, textDecoration: "underline", textUnderlineOffset: "3px", alignSelf: "flex-start"}}>{I(v.t?.delResend)}</button> : null}
    </div> : null;
  return (
    <section style={{padding: sec + " 0"}}>
      <div style={{...wrap, ...split, animation: "mk-fade .25s ease-out"}}>
        <div style={{display: "flex", flexDirection: "column", gap: "12px"}}>
          <div style={kicker}>{I(d?.stepLabel)}</div>
          <h1 style={h1}>{I(d?.step3 ? v.t?.delDoneTitle : v.t?.delTitle)}</h1>
          {d?.step1 ? <p style={lead}>{I(v.t?.delSub)}</p> : null}
        </div>
        <div style={{...card, display: "flex", flexDirection: "column", gap: "16px"}}>
          {d?.step1 ? <>
              <label style={{display: "flex", flexDirection: "column", gap: "6px"}}>
                <span style={label}>{I(v.t?.delLogin)}</span>
                <input name="login" autoComplete="username" autoCapitalize="none" spellCheck={false} value={val(d?.login, "")} onChange={v.onDelLogin} onKeyDown={v.onDelLoginKey} {...aria} style={box} />
              </label>
              {err}
              <button className="gc-pill" onClick={v.delSend} disabled={!d?.canSend} style={{...pillDark, opacity: d?.canSend ? "1" : ".55"}}>{I(d?.busy ? v.t?.delWait : v.t?.delSend)}</button>
              <p style={small}>{I(v.t?.delOther)}</p>
            </> : null}
          {d?.step2 ? <>
              <div role="status" style={note(false)}>{I(v.t?.delSent)}</div>
              <label style={{display: "flex", flexDirection: "column", gap: "6px"}}>
                <span style={label}>{I(v.t?.delCode)}</span>
                <input name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={val(d?.code, "")} onChange={v.onDelCode} {...aria} style={{...box, fontFamily: display, fontSize: "22px", letterSpacing: ".3em", textAlign: "center"}} />
              </label>
              <div style={note(true)}>{I(v.t?.delWarn)}</div>
              <label style={{display: "flex", alignItems: "center", gap: "10px", minHeight: "44px", cursor: "pointer", fontSize: fs.base, color: ink, fontWeight: "600"}}>
                <input type="checkbox" checked={val(d?.ok, false)} onChange={v.toggleDelOk} style={{width: "20px", height: "20px", accentColor: red}} />
                {I(v.t?.delUnderstand)}
              </label>
              {err}
              <button className="gc-pill" onClick={v.delConfirm} disabled={!d?.canDelete} style={{...pillDark, border: "1.5px solid " + red, background: red, opacity: d?.canDelete ? "1" : ".55"}}>{I(d?.busy ? v.t?.delWait : v.t?.delBtn)}</button>
              <div style={{display: "flex", flexWrap: "wrap", gap: "4px 20px"}}>
                <button className="gc-link" onClick={v.delResend} style={textBtn}>{I(v.t?.delResend)}</button>
                <button className="gc-link" onClick={v.delBack} style={textBtn}>{I(v.t?.delChange)}</button>
              </div>
            </> : null}
          {d?.step3 ? <div role="status" style={{display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "12px", padding: "8px 0"}}>
              {doneTick}
              <div style={note(false)}>{I(v.t?.delDoneSub)}</div>
              <p style={body}>{I(v.t?.delDoneMore)}</p>
              <a className="gc-pill" href={v.homeHref} onClick={v.homeLink} style={pillLight}>{I(v.t?.nav_home)}</a>
            </div> : null}
        </div>
      </div>
    </section>
  );
}
