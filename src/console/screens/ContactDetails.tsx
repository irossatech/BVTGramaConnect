// Add your email and mobile number (official wallet; BackEnd contract section 3, "Contact details"): every official
// adds both and confirms the email with a 6-digit code before anything else opens. Built from the change-password card.
import { I, css, val } from "../../shared/dc";
import type { View } from "../Console";

const label = {fontSize: "13px", fontWeight: "700", color: "#0A2550"} as const;
const input = {width: "100%", boxSizing: "border-box", height: "48px", padding: "0 14px", border: "1px solid #cfd8e3", borderRadius: "10px", fontSize: "15px", outlineColor: "#0D3B7A"} as const;
const error = {fontSize: "12.5px", color: "#b3261e", fontWeight: "600", lineHeight: "1.45"} as const;
const link = {background: "none", border: "0", color: "#647182", fontWeight: "700", cursor: "pointer"} as const;

export default function ContactDetails({ v }: { v: View }) {
  return (
    <div style={{display: "flex", flexDirection: "column", gap: "18px", animation: "sa-fade .2s ease-out"}}>
        <div>
          <div style={{fontFamily: "'Rubik',sans-serif", fontSize: "26px", fontWeight: "700", color: "#0A2550"}}>{v.ctCode ? "Check your email" : "Your email and mobile number"}</div>
          <div style={{color: "#647182", marginTop: "4px", lineHeight: "1.5"}}>{v.ctCode ? <>We sent a 6-digit code to <b style={{color: "#0A2550"}}>{I(v.ctHint)}</b>. Can't see it? Check your spam folder too.</> : v.ctLaterLabel ? "Add your email and mobile number. We will send a 6-digit code to the email. Confirm it by the last day below to keep working." : "Add your email and mobile number before you continue. We will send a 6-digit code to the email."}</div>
        </div>
        {v.ctCode ? (
          <>
            <label style={{display: "flex", flexDirection: "column", gap: "6px"}}>
              <span style={label}>6-digit code</span>
              <input name="ct-code" value={val(v.ctCodeVal, "")} onChange={v.onCt} onKeyDown={v.onCtKey} inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus aria-invalid={!!v.ctCodeErr} aria-describedby="ct-code-err" style={{...input, borderColor: v.ctCodeBorder, fontSize: "20px", letterSpacing: ".3em"}} />
              <span id="ct-code-err" role="alert" style={error}>{I(v.ctCodeErr)}</span>
            </label>
            <button onClick={v.ctVerify} disabled={v.ctCannotVerify} style={css(`height:48px;border:0;border-radius:999px;background:#0D3B7A;color:#fff;font-size:15px;font-weight:700;cursor:pointer;opacity: ${v.ctVerifyOpacity ?? ""}`)}>{I(v.ctVerifyLabel)}</button>
            <div style={{display: "flex", justifyContent: "space-between"}}>
              <button onClick={v.ctChange} style={link}>‹ Change email</button>
              <button onClick={v.ctAgain} disabled={v.ctCannotAgain} style={{...link, color: v.ctAgainColor}}>{I(v.ctAgainLabel)}</button>
            </div>
          </>
        ) : (
          <>
            <label style={{display: "flex", flexDirection: "column", gap: "6px"}}>
              <span style={label}>Email</span>
              <input name="ct-email" type="email" value={val(v.ctEmail, "")} onChange={v.onCt} onKeyDown={v.onCtKey} autoComplete="email" maxLength={254} aria-invalid={!!v.ctEmailErr} aria-describedby="ct-email-err" style={{...input, borderColor: v.ctEmailBorder}} />
              <span id="ct-email-err" role="alert" style={error}>{I(v.ctEmailErr)}</span>
            </label>
            <label style={{display: "flex", flexDirection: "column", gap: "6px"}}>
              <span style={label}>Mobile number</span>
              <input name="ct-mobile" type="tel" value={val(v.ctMobile, "")} onChange={v.onCt} onKeyDown={v.onCtKey} autoComplete="tel-national" maxLength={16} placeholder="10 digits" aria-invalid={!!v.ctMobileErr} aria-describedby="ct-mobile-err" style={{...input, borderColor: v.ctMobileBorder}} />
              <span id="ct-mobile-err" role="alert" style={error}>{I(v.ctMobileErr)}</span>
              <span style={{fontSize: "12.5px", color: "#647182", lineHeight: "1.5"}}>No other official or citizen account may use them. Only another Super Admin can change them later.</span>
            </label>
            {v.ctErr ? <div role="alert" style={{padding: "10px 12px", borderRadius: "10px", background: "#FDF0E4", color: "#9a4a0c", fontSize: "13px", fontWeight: "600"}}>{I(v.ctErr)}</div> : null}
            <button onClick={v.ctSend} disabled={v.ctCannotSend} style={css(`height:48px;border:0;border-radius:999px;background:#0D3B7A;color:#fff;font-size:15px;font-weight:700;cursor:pointer;opacity: ${v.ctSendOpacity ?? ""}`)}>{I(v.ctSendLabel)}</button>
          </>
        )}
        <div style={{display: "flex", justifyContent: "space-between"}}>
          <button onClick={v.ctSignOut} style={link}>‹ Sign out</button>
          {v.ctLaterLabel ? <button onClick={v.ctLater} style={link}>{I(v.ctLaterLabel)}</button> : null}
        </div>
      </div>
  );
}
