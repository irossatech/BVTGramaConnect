// Contact page, kept plain so everybody understands it (owner's request, 24 Dec 2026): how to reach us on the left, an ordinary
// form on the right, and below them the usual problems with their answers, all open. Nothing to turn, unfold or work out.
import { I, val } from "../../shared/dc";
import type { View } from "../Site";
import { CAT, blue, card, display, headGap, ink, line, red, rsp, sec, split, ui } from "../ui/theme";
import { Icon, IconDot, doneTick } from "../ui/parts";
import type { ReactNode } from "react";

const TOPICS = [
  { ...CAT.announce, icon: "add_home_work" },
  { ...CAT.news, icon: "key" },
  { ...CAT.schemes, icon: "warning" },
  { ...CAT.updates, icon: "build" },
  { ...CAT.location, icon: "badge" },
] as const;

/** "Message sent" is shorter than the form: on a phone it would end up above the screen. */
const show = (e: HTMLElement | null) => e?.scrollIntoView({ block: "nearest" });

type Field = "name" | "mobile" | "village" | "message";

export default function Contact({ v }: { v: View }) {
  const { fs, wrap, h1, h2, h3, lead, body, small, pillDark, pillLight, link, field, label } = ui(v);
  const f = v.form;
  // Every field is required: a star after its name, and a message under it when Send finds it empty or wrong.
  const bad = (n: Field) => !!v.errs?.[n];
  const props = (n: Field, placeholder: string | undefined) => ({name: n, placeholder, required: true, "aria-required": true, "aria-invalid": bad(n), "aria-describedby": bad(n) ? "err-" + n : undefined, value: val(f?.[n], ""), onChange: v.onField, style: {...field, ...(bad(n) ? {borderColor: red, outlineColor: red} : null)}});
  const row = (n: Field, name: string | undefined, err: string | undefined, input: ReactNode) => (
    <div style={{display: "flex", flexDirection: "column", gap: "6px"}}>
      <label style={{display: "flex", flexDirection: "column", gap: "6px"}}>
        <span style={{...label, fontSize: fs.base}}>{I(name)} <span aria-hidden="true" style={{color: red}}>*</span></span>
        {input}
      </label>
      {bad(n) ? <p id={"err-" + n} style={{...small, color: red, fontWeight: "600"}}>{I(err)}</p> : null}
    </div>
  );
  const way = (icon: "call" | "mail" | "location_on", name: string | undefined, value: ReactNode) => (
    <li style={{display: "flex", gap: "16px"}}>
      <IconDot name={icon} color={blue} size="44px" />
      <div style={{...body, minWidth: "0"}}><b style={{color: ink}}>{I(name)}</b><br />{value}</div>
    </li>
  );
  const reach = {display: "inline-block", padding: "6px 0", color: blue, fontWeight: "700", overflowWrap: "anywhere"} as const; // tall enough to tap
  return (
    <>
    <section style={{padding: sec + " 0"}}>
      <div style={{...wrap, ...split, animation: "mk-fade .25s ease-out"}}>
        <div style={{display: "flex", flexDirection: "column", gap: "12px"}}>
          <h1 style={h1}>{I(v.t?.contactTitle)}</h1>
          <p style={lead}>{I(v.t?.contactSub)}</p>
          <ul style={{listStyle: "none", margin: "16px 0 0", padding: "0", display: "flex", flexDirection: "column", gap: "24px"}}>
            {way("call", v.t?.callUs, <><a className="gc-link" href={v.contact?.tel} style={{...reach, fontFamily: display, fontSize: "24px", lineHeight: "1.3"}}>{I(v.contact?.phone)}</a><br />{I(v.contact?.hours)}</>)}
            {way("mail", v.t?.mailUs, <a className="gc-link" href={v.contact?.mailto} style={reach}>{I(v.contact?.email)}</a>)}
            {way("location_on", v.t?.officeLabel, <>{I(v.contact?.addr1)}<br />{I(v.contact?.addr2)}</>)}
          </ul>
        </div>
        <div style={card}>
          {v.sent ? <div key="sent" ref={show} role="status" style={{display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "12px"}}>
            {doneTick}
            <h2 style={h2}>{I(v.t?.sentTitle)}</h2>
            <p style={{...body, fontSize: fs.md}}>{I(v.t?.sentBody)} <b style={{color: ink, whiteSpace: "nowrap"}}>{"+91 " + f?.mobile}</b></p>
            <button className="gc-pill" onClick={v.resetForm} style={{...pillLight, marginTop: "8px"}}>{I(v.t?.sendAnother)}</button>
          </div> : null}
          {v.notSent ? <div key="write" style={{display: "flex", flexDirection: "column", gap: "18px"}}>
            <h2 style={h2}>{I(v.t?.formTitle)}</h2>
            {row("name", v.t?.fName, v.t?.errName, <input {...props("name", v.t?.fNamePh)} autoComplete="name" onKeyDown={v.onFieldKey} />)}
            {row("mobile", v.t?.fMobile, v.t?.errMobile, <input {...props("mobile", v.t?.fMobilePh)} type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} onKeyDown={v.onFieldKey} />)}
            {row("village", v.t?.fVillage, v.t?.errVillage, <input {...props("village", v.t?.fVillagePh)} autoComplete="address-level2" onKeyDown={v.onFieldKey} />)}
            {row("message", v.t?.fMessage, v.t?.errMessage, <textarea {...props("message", v.t?.fMessagePh)} rows={4} style={{...props("message", "").style, height: "auto", padding: "12px 14px", lineHeight: "1.5", resize: "vertical"}} />)}
            <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{position: "absolute", left: "-10000px", width: "1px", height: "1px", opacity: "0"}} />
            {v.formError ? <div role="alert" style={{...body, color: red, fontWeight: "600"}}>{I(v.t?.fError)}</div> : null}
            <button className="gc-pill" onClick={v.submitForm} disabled={v.sending} aria-busy={v.sending} style={{...pillDark, width: "100%", opacity: v.sending ? ".55" : "1"}}>{I(v.sending ? v.t?.delWait : v.t?.fSend)}</button>
            <p style={{...small, maxWidth: "none"}}>{I(v.t?.ctSafe)} {I(v.t?.formNote)} <a href={v.privacyHref} onClick={v.privacyLink} style={link}>{I(v.t?.footPrivacy)}</a></p>
          </div> : null}
        </div>
      </div>
    </section>
    <section style={{background: "#fff", padding: sec + " 0"}}>
      <div style={{...wrap, display: "flex", flexDirection: "column", gap: headGap}}>
        <h2 style={h2}>{I(v.t?.ctTitle)}</h2>
        <ul style={{listStyle: "none", margin: "0", padding: "0"}}>
          {v.contactHelp.map((x, i) => (
            <li key={i} style={{...split, rowGap: "4px", padding: "20px 0", borderTop: "1px solid " + line}}>
              <h3 style={{...h3, display: "flex", gap: "16px"}}><Icon name={TOPICS[i].icon} size="28px" style={{color: TOPICS[i].color}} />{I(x.title)}</h3>
              <p style={{...body, maxWidth: "none", paddingLeft: rsp("0", "44px")}}>{I(x.desc)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
    </>
  );
}
