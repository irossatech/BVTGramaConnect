// The confirm / prompt dialog.
import React from "react";
import { SearchSelect } from "../ui/parts";
import { I, css, list, val } from "../../shared/dc";
import type { View } from "../Console";

export default function ConfirmModal({ v }: { v: View }) {
  return (
    <>
      {" "}
      <div style={{position: "fixed", inset: "0", background: "rgba(10,37,80,.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: "60"}}>
        <div role="dialog" aria-modal="true" aria-labelledby="gc-modal-title" aria-describedby="gc-modal-body" style={{width: "min(460px, calc(100vw - 32px))", background: "#fff", borderRadius: "16px", padding: "24px", display: "flex", flexDirection: "column", gap: "14px", boxShadow: "0 20px 60px rgba(0,0,0,.25)", animation: "sa-fade .15s ease-out"}}>
          <div id="gc-modal-title" style={{fontFamily: "'Rubik',sans-serif", fontSize: "19px", fontWeight: "700", color: "#0A2550"}}>{I(v.modal?.title)}</div>
          {list(v.modal?.facts).length ? <dl style={{margin: "0", border: "1px solid #eef2f6", borderRadius: "12px", overflow: "hidden"}}>
              {list(v.modal?.facts).map((f, i) => (
                <div key={f.label} style={{display: "grid", gridTemplateColumns: "96px 1fr", gap: "12px", padding: "9px 14px", borderTop: i ? "1px solid #f3f5f8" : "0", alignItems: "baseline"}}>
                  <dt style={{fontSize: "12px", fontWeight: "600", color: "#647182"}}>{f.label}</dt>
                  <dd style={{margin: "0", fontSize: "14px", fontWeight: "600", color: "#17212e", overflowWrap: "anywhere"}}>
                    {f.value}
                    {f.note ? <span style={{marginLeft: "6px", padding: "1px 8px", borderRadius: "999px", fontSize: "11px", fontWeight: "700", background: f.ok ? "#e4f4df" : "#fff0dc", color: f.ok ? "#1d7a33" : "#b35a0e"}}>{f.note}</span> : null}
                  </dd>
                </div>
              ))}
            </dl> : null}
          <div id="gc-modal-body" style={{fontSize: "14px", color: "#3b4a5c", lineHeight: "1.55"}}>{I(v.modal?.body)}</div>
          {v.modal?.hasSelect ? <label style={{display: "flex", flexDirection: "column", gap: "6px"}}>
              <span style={{fontSize: "12px", fontWeight: "700", color: "#0A2550"}}>{I(v.modal?.selectLabel)}</span>
              <SearchSelect value={val(v.modalSel, "")} onChange={v.onModalSel} style={{height: "44px", padding: "0 12px", border: "1px solid #cfd8e3", borderRadius: "10px", fontSize: "14px", background: "#fff"}}>
                {list(v.modal?.options).map((_o, _i1) => (
                  <React.Fragment key={_i1}>
                    <option value={val(_o?.id, "")}>{_o?.label}</option>
                  </React.Fragment>
                ))}
              </SearchSelect>
            </label> : null}
          {v.modal?.needsText ? <label style={{display: "flex", flexDirection: "column", gap: "6px"}}>
              <span style={{fontSize: "12px", fontWeight: "700", color: "#0A2550"}}>{I(v.modal?.textLabel)}</span>
              <textarea value={val(v.modalText, "")} onChange={v.onModalText} rows={4} autoFocus={true} style={{padding: "12px", border: "1px solid #cfd8e3", borderRadius: "10px", fontSize: "14px", lineHeight: "1.5", resize: "none", outlineColor: "#0D3B7A"}} />
            </label> : null}
          {v.modal?.hasInput ? <label style={{display: "flex", flexDirection: "column", gap: "6px"}}>
              <span style={{fontSize: "12px", fontWeight: "700", color: "#0A2550"}}>{I(v.modal?.inputLabel)}</span>
              <span style={{display: "flex", gap: "10px"}}>
                <input type={v.modal?.inputType || "text"} value={val(v.modalText, "")} onChange={v.onModalText} placeholder={v.modal?.inputPh} autoComplete={v.modal?.inputType === "password" ? "current-password" : "off"} style={{flex: "1", height: "44px", padding: "0 12px", border: "1px solid #cfd8e3", borderRadius: "10px", fontSize: "14px", outlineColor: "#0D3B7A"}} />
                {v.modal?.hasGen ? <button onClick={v.genModal} style={{height: "44px", padding: "0 18px", border: "1.5px solid #cfd8e3", borderRadius: "999px", background: "#fff", color: "#3b4a5c", fontWeight: "700", cursor: "pointer"}}>Generate</button> : null}
              </span>
            </label> : null}
          {v.modal?.input2Label ? <label style={{display: "flex", flexDirection: "column", gap: "6px"}}>
              <span style={{fontSize: "12px", fontWeight: "700", color: "#0A2550"}}>{I(v.modal?.input2Label)}</span>
              <input type="text" lang="te" value={val(v.modalText2, "")} onChange={v.onModalText2} placeholder={v.modal?.input2Ph} autoComplete="off" style={{height: "44px", padding: "0 12px", border: "1px solid #cfd8e3", borderRadius: "10px", fontSize: "14px"}} />
            </label> : null}
          {v.modal?.imageLabel ? <div style={{display: "flex", flexDirection: "column", gap: "6px"}}>
              <span style={{fontSize: "12px", fontWeight: "700", color: "#0A2550"}}>{I(v.modal?.imageLabel)}</span>
              <div style={{display: "flex", alignItems: "center", gap: "12px", padding: "10px 12px", borderRadius: "12px", background: "#fff", border: v.modal?.image ? "2px solid #0D3B7A" : "1px solid #cfd8e3"}}>
                <span style={{width: "48px", height: "48px", borderRadius: "50%", background: "#f7f9fb", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: "0", overflow: "hidden"}}>
                  {v.modal?.image ? <img src={v.modal.image} alt="" style={{width: "100%", height: "100%", objectFit: "cover"}} /> : <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0D3B7A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 20h16" /></svg>}
                </span>
                <span style={{flex: "1", display: "flex", flexDirection: "column", gap: "2px", minWidth: "0"}}>
                  <span style={{fontWeight: "700", fontSize: "13.5px", color: "#0A2550"}}>{v.modal?.image ? "Your icon" : "Upload an icon"}</span>
                  <span style={{fontSize: "12px", color: "#647182"}}>Square, at least 64 × 64, PNG, JPG or WebP up to 2 MB.</span>
                </span>
                <button type="button" onClick={v.modal?.pickImage} style={{height: "32px", padding: "0 14px", border: "1px solid #cfd8e3", borderRadius: "999px", background: "#fff", color: "#0D3B7A", fontWeight: "700", cursor: "pointer", fontSize: "12px", flexShrink: "0"}}>{v.modal?.image ? "Change" : "Upload"}</button>
              </div>
            </div> : null}
          {v.modal?.hasSecret ? <span style={{display: "flex", gap: "10px"}}>
              <input type="text" aria-label="Temporary password" readOnly={true} value={val(v.modal?.secret, "")} onChange={v.noop} autoComplete="off" style={{flex: "1", height: "44px", padding: "0 12px", border: "1px solid #cfd8e3", borderRadius: "10px", fontSize: "14px", outlineColor: "#0D3B7A", letterSpacing: ".08em"}} />
              <button onClick={v.copySecret} style={{height: "44px", padding: "0 18px", border: "1.5px solid #cfd8e3", borderRadius: "999px", background: "#fff", color: "#3b4a5c", fontWeight: "700", cursor: "pointer"}}>Copy</button>
            </span> : null}
          <div style={{display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "4px"}}>
            {v.modal?.hasCancel ? <button onClick={v.closeModal} style={{height: "42px", padding: "0 18px", border: "1.5px solid #cfd8e3", borderRadius: "999px", background: "#fff", color: "#3b4a5c", fontWeight: "700", cursor: "pointer"}}>Cancel</button> : null}
            <button onClick={v.confirmModal} disabled={v.modal?.cannot} style={css(`height:42px;padding:0 20px;border:0;border-radius:999px;color:#fff;font-weight:700;cursor:pointer;background: ${v.modal?.bg ?? ""};opacity: ${v.modal?.opacity ?? ""}`)}>{I(v.modal?.confirmLabel)}</button>
          </div>
        </div>
      </div>
      {" "}
    </>
  );
}
