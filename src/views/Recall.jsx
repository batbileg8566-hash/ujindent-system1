import React, { useState } from "react";
import { useApp } from "../context.js";
import { TODAY } from "../data.js";
import { Chip } from "../ui.jsx";
import { initials, phoneFmt } from "../utils.js";

/* ═══════════ ДАХИН ДУУДЛАГА ═══════════ */
export function Recall() {
  const { s, can, act, setModal, setDrawer } = useApp();
  const [months, setMonths] = useState(6);
  const since = (d) => Math.floor((Date.now() - new Date(d)) / 2629800000);
  const list = s.patients.filter((p) => p.last && since(p.last) >= months && !s.appts.some((a) => a.patientId === p.id && a.date >= TODAY && a.status === "confirmed")).sort((a, b) => a.last.localeCompare(b.last));
  const sent = (id) => s.sms.some((x) => x.patientId === id && x.kind === "Үзлэгийн урилга" && x.date === TODAY);
  return (
    <>
      <div className="head"><div><h1>Дахин дуудлага</h1><p>Үзлэгийн хугацаа өнгөрсөн, цаг аваагүй {list.length} өвчтөн.</p></div>
        <div className="seg">{[3, 6, 12].map((m) => <button key={m} className={months === m ? "on" : ""} onClick={() => setMonths(m)}>{m} сар</button>)}</div></div>
      <div className="panel"><div className="list">
        {list.length === 0 && <div className="empty">Энэ хугацаагаар дуудах өвчтөн алга.</div>}
        {list.map((p) => (
          <div className="item" key={p.id} style={{ flexWrap: "wrap" }}>
            <div className="av">{initials(p.name)}</div>
            <div className="grow" style={{ minWidth: 180 }}><button className="link" onClick={() => setDrawer(p.id)}>{p.name}</button><small>{phoneFmt(p.phone)}. Сүүлийн үзлэг {p.last}</small></div>
            <Chip tone={since(p.last) >= 10 ? "pink" : "gold"}>{since(p.last)} сар өнгөрсөн</Chip>
            {can.desk && (!p.recall ? <Chip>Урилга авахгүй</Chip> : sent(p.id) ? <Chip tone="ok" dot>SMS илгээсэн</Chip> : <button className="btn sm" onClick={() => act.sms(p.id, "Үзлэгийн урилга")}>SMS илгээх</button>)}
            {can.desk && <button className="btn sm pri" onClick={() => setModal({ type: "appt", patientId: p.id })}>Цаг өгөх</button>}
          </div>
        ))}
      </div></div>
      <p className="hint" style={{ marginTop: 12 }}>SMS зөвхөн урилга авахыг зөвшөөрсөн өвчтөнд очно. Текстэд онош, эмчилгээний нэр орохгүй.</p>
    </>
  );
}
