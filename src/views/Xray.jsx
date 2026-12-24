import React, { useState } from "react";
import { useApp } from "../context.js";
import { TODAY } from "../data.js";
import { Chip, Fld } from "../ui.jsx";
import { initials, uname } from "../utils.js";

/* ═══════════ РЕНТГЕН ═══════════ */
export const MOD = { IO: "Шүдний зураг (IO)", PX: "Панорама (PX)" };

export function XrayThumb({ x }) {
  const pano = x.modality === "PX";
  return (
    <div className="xr">
      <svg viewBox="0 0 200 120" role="img" aria-label={MOD[x.modality]}>
        {x.status === "ordered" ? <text x="100" y="64" textAnchor="middle" fill="#9AA3B2" fontSize="11">Зураг хүлээгдэж байна</text> : pano ? <>
          <path d="M20 52Q100 14 180 52Q100 42 20 52Z" fill="#8E97A6" opacity=".5" /><path d="M20 70Q100 108 180 70Q100 80 20 70Z" fill="#8E97A6" opacity=".5" />
          {[...Array(14)].map((_, i) => <rect key={i} x={26 + i * 11} y={45 - Math.sin(i / 13 * Math.PI) * 6} width="8" height="13" rx="3" fill="#E7EAF0" opacity=".85" />)}
          {[...Array(14)].map((_, i) => <rect key={"b" + i} x={26 + i * 11} y={65 + Math.sin(i / 13 * Math.PI) * 6} width="8" height="13" rx="3" fill="#E7EAF0" opacity=".85" />)}
        </> : <>
          <rect x="58" y="16" width="84" height="88" rx="8" fill="#8E97A6" opacity=".35" /><rect x="88" y="26" width="24" height="40" rx="9" fill="#E7EAF0" opacity=".9" />
          <path d="M92 66L96 94M108 66L104 94" stroke="#E7EAF0" strokeWidth="7" strokeLinecap="round" opacity=".9" />
        </>}
      </svg>
      <div><b style={{ fontWeight: 600 }}>{MOD[x.modality]}</b><div className="hint">{x.tooth ? "Шүд " + x.tooth + ", " : ""}{x.date === TODAY ? "өнөөдөр" : x.date}</div></div>
    </div>
  );
}

export function Xray() {
  const { s, role, inBr, patient, act, openPatient, can } = useApp();
  const vis = s.xrays.filter((x) => inBr(x) && can.xray(x.patientId));
  const todo = vis.filter((x) => x.status === "ordered"), done = vis.filter((x) => x.status === "captured");
  return (
    <>
      <div className="head"><div><h1>Рентген</h1><p>{role === "radiologist" ? "Эмчийн захиалсан зураг авах ажил." : "Таны өвчтөнүүдийн захиалга, зураг."}</p></div></div>
      <div className="panel" style={{ marginBottom: 16 }}>
        <h3>Хүлээгдэж буй захиалга</h3>
        <div className="list" style={{ marginTop: 8 }}>
          {todo.length === 0 && <div className="empty">Хүлээгдэж буй захиалга алга.</div>}
          {todo.map((x) => (
            <div className="item" key={x.id}>
              <div className="av">{initials(patient(x.patientId).name)}</div>
              <div className="grow"><button className="link" onClick={() => openPatient(x.patientId)}>{patient(x.patientId).name}</button><small>{MOD[x.modality]}{x.tooth ? ", шүд " + x.tooth : ""}. Захиалсан: {uname(x.orderedBy)}</small></div>
              {role === "radiologist" ? <button className="btn sm pri" onClick={() => act.captureXray(x.id)}>Зураг оруулах</button> : <Chip tone="gold" dot>Рентгенч хүлээж байна</Chip>}
            </div>
          ))}
        </div>
      </div>
      <div className="xgrid">{done.map((x) => <div key={x.id}><XrayThumb x={x} /><button className="link" style={{ fontSize: 13, marginTop: 6 }} onClick={() => openPatient(x.patientId)}>{patient(x.patientId).name}</button></div>)}</div>
    </>
  );
}

export function XrayModal({ m }) {
  const { act, setModal, patient } = useApp();
  const [f, setF] = useState({ modality: "IO", tooth: m.tooth || "" });
  return (
    <>
      <div className="scrim top" onClick={() => setModal(null)} />
      <div className="modal" role="dialog" aria-modal="true" aria-label="Рентген захиалах">
        <button className="x" onClick={() => setModal(null)} aria-label="Хаах">×</button>
        <h2>Рентген захиалах</h2><p className="hint">{patient(m.patientId).name}</p>
        <div className="seg full">{Object.entries(MOD).map(([k, v]) => <button key={k} className={f.modality === k ? "on" : ""} onClick={() => setF({ ...f, modality: k })}>{v}</button>)}</div>
        {f.modality === "IO" && <Fld label="Шүдний дугаар (FDI)"><input value={f.tooth} onChange={(e) => setF({ ...f, tooth: e.target.value.replace(/\D/g, "").slice(0, 2) })} placeholder="26" /></Fld>}
        <div className="acts"><button className="btn" onClick={() => setModal(null)}>Болих</button><button className="btn pri" disabled={f.modality === "IO" && f.tooth.length !== 2} onClick={() => act.orderXray(m.patientId, f.modality === "IO" ? f.tooth : "", f.modality)}>Рентгенчид илгээх</button></div>
      </div>
    </>
  );
}
