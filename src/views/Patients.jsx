import React, { useState } from "react";
import { useApp } from "../context.js";
import { Chip, Fld, Icon } from "../ui.jsx";
import { age, initials, phoneFmt } from "../utils.js";

/* ═══════════ ӨВЧТӨНИЙ ЖАГСААЛТ ═══════════ */
export function Patients() {
  const { s, role, can, openPatient, setModal } = useApp();
  const [q, setQ] = useState("");
  const list = s.patients.filter((p) => (p.name + p.phone + p.no).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <div className="head">
        <div><h1>Өвчтөн</h1><p>Бүх салбарт нэг бүртгэл. {s.patients.length} өвчтөн.</p></div>
        <div className="flex">
          <Fld label=""><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Жагсаалтаас шүүх" aria-label="Жагсаалтаас шүүх" style={{ width: 220 }} /></Fld>
          {can.desk && <button className="btn pri" onClick={() => setModal({ type: "patient" })}><Icon n="plus" />Шинэ өвчтөн</button>}
        </div>
      </div>
      <div className="panel" style={{ overflow: "hidden" }}>
        <table className="tbl">
          <thead><tr><th>Нэр</th><th>Дугаар</th>{role !== "radiologist" && <th>Утас</th>}<th>Нас</th><th>Сүүлийн үзлэг</th></tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id} className="click" tabIndex={0} onClick={() => openPatient(p.id)} onKeyDown={(e) => e.key === "Enter" && openPatient(p.id)}>
                <td><div className="flex" style={{ flexWrap: "nowrap" }}><div className="av">{initials(p.name)}</div><b style={{ fontWeight: 600 }}>{p.name}</b>{(can.clinical(p.id) || role === "radiologist") && p.allergy && <Chip tone="pink">Харшил</Chip>}</div></td>
                <td className="keep">{p.no}</td>{role !== "radiologist" && <td>{phoneFmt(p.phone)}</td>}<td>{p.dob ? age(p.dob) : ""}</td><td>{p.last || "Үзүүлээгүй"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <div className="empty">Тохирох өвчтөн алга.</div>}
      </div>
    </>
  );
}

export function PatientModal({ m }) {
  const { s, act, setModal, openPatient } = useApp();
  const [f, setF] = useState({ name: m.name || "", phone: "", dob: "" });
  const key = f.name.trim().toLowerCase().replace(/^.\.\s*/, "");
  const similar = s.patients.filter((p) => (f.phone.length === 8 && p.phone === f.phone) || (key.length >= 3 && p.name.toLowerCase().includes(key)));
  const ok = f.name.trim().length >= 2 && /^\d{8}$/.test(f.phone);
  return (
    <>
      <div className="scrim top" onClick={() => setModal(null)} />
      <div className="modal" role="dialog" aria-modal="true" aria-label="Шинэ өвчтөн">
        <button className="x" onClick={() => setModal(null)} aria-label="Хаах">×</button>
        <h2>Шинэ өвчтөн</h2>
        <Fld label="Овгийн эхний үсэг, нэр"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Б. Жишээ" autoFocus /></Fld>
        <div className="row">
          <Fld label="Утас"><input value={f.phone} inputMode="numeric" maxLength={8} onChange={(e) => setF({ ...f, phone: e.target.value.replace(/\D/g, "") })} placeholder="8 орон" /></Fld>
          <Fld label="Төрсөн огноо"><input type="date" value={f.dob} onChange={(e) => setF({ ...f, dob: e.target.value })} /></Fld>
        </div>
        {similar.length > 0 && (
          <div className="visit">
            <b>Төстэй бүртгэл байна</b><p className="hint" style={{ margin: "2px 0 8px" }}>Ижил хүн бол шинээр бүртгэхгүйгээр нээнэ үү.</p>
            {similar.map((p) => <div key={p.id} className="item" style={{ padding: "6px 0" }}><div className="grow"><b>{p.name}</b><small>{phoneFmt(p.phone)}, {p.dob}</small></div><button className="btn sm" onClick={() => { setModal(null); openPatient(p.id); }}>Энэ өвчтөнийг нээх</button></div>)}
          </div>
        )}
        <div className="acts"><button className="btn" onClick={() => setModal(null)}>Болих</button><button className="btn pri" disabled={!ok} onClick={() => act.addPatient(f)}>{similar.length ? "Өөр хүн, шинээр бүртгэх" : "Өвчтөн бүртгэх"}</button></div>
      </div>
    </>
  );
}
