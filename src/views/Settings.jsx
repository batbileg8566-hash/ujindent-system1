import React, { useState } from "react";
import { useApp } from "../context.js";
import { ROLES, SERVICES, STAFF, WD } from "../data.js";
import { Chip } from "../ui.jsx";
import { bname, fmt, initials, uname } from "../utils.js";

/* ═══════════ ТОХИРГОО ═══════════ */
/* Үнийн жагсаалт: удирдлага, ахлах эмч засна, түүх хадгалагдана (7А) / Price list with history */
function Prices() {
  const { s, act, price } = useApp();
  const [edit, setEdit] = useState({});
  return (
    <div className="panel" style={{ overflow: "hidden" }}>
      <h3 style={{ paddingBottom: 8 }}>Үнийн жагсаалт</h3>
      <table className="tbl"><thead><tr><th>Код</th><th>Үйлчилгээ</th><th className="num">Одоогийн үнэ</th><th>Шинэ үнэ</th></tr></thead>
        <tbody>{SERVICES.map((x) => {
          const v = edit[x.id] ?? "", n = Number(v);
          const hist = s.prices.filter((y) => y.serviceId === x.id).length;
          return (
            <tr key={x.id}><td className="keep">{x.code}</td><td>{x.name}{hist > 1 && <small className="hint"> {hist - 1} удаа өөрчилсөн</small>}</td><td className="num">{fmt(price(x.id))}</td>
              <td className="keep"><div className="flex" style={{ flexWrap: "nowrap" }}>
                <input aria-label={"Шинэ үнэ: " + x.name} value={v} inputMode="numeric" style={{ width: 110 }} onChange={(e) => setEdit({ ...edit, [x.id]: e.target.value.replace(/\D/g, "") })} />
                <button className="btn sm" disabled={!v || n === price(x.id)} onClick={() => { act.setPrice(x.id, n); setEdit({ ...edit, [x.id]: "" }); }}>Хадгалах</button>
              </div></td></tr>
          );
        })}</tbody></table>
      <p className="hint" style={{ padding: "8px 0 0" }}>Шинэ үнэ дараагийн нэхэмжлэхээс эхэлнэ. Өмнөх нэхэмжлэх хуучин үнээрээ үлдэнэ.</p>
    </div>
  );
}

/* Эмчийн хуваарь, баярын өдөр: ахлах эмч засна (3.1) / Dentist schedules and holidays, edited by the head dentist */
const HOURS = Array.from({ length: 23 }, (_, i) => String(9 + Math.floor(i / 2)).padStart(2, "0") + (i % 2 ? ":30" : ":00"));
function Schedules() {
  const { s, act } = useApp();
  const [hd, setHd] = useState({ date: "", name: "" });
  return (
    <div className="panel" style={{ overflow: "hidden" }}>
      <h3 style={{ paddingBottom: 8 }}>Эмчийн хуваарь</h3>
      <table className="tbl"><thead><tr><th>Эмч</th><th>Салбар</th><th>Өдөр</th><th>Цаг</th></tr></thead>
        <tbody>{s.schedules.map((x) => (
          <tr key={x.dentistId + x.branchId}><td>{uname(x.dentistId)}</td><td>{bname(x.branchId)}</td>
            <td className="keep"><div className="flex" role="group" aria-label={"Ажлын өдөр: " + uname(x.dentistId) + ", " + bname(x.branchId)}>{[1, 2, 3, 4, 5, 6, 0].map((d) => (
              <button key={d} className={"btn sm" + (x.days.includes(d) ? " pri" : "")} aria-pressed={x.days.includes(d)} onClick={() => act.setSchedule(x.dentistId, x.branchId, { days: x.days.includes(d) ? x.days.filter((y) => y !== d) : [...x.days, d] })}>{WD[d]}</button>
            ))}</div></td>
            <td className="keep"><select aria-label={"Эхлэх: " + uname(x.dentistId) + ", " + bname(x.branchId)} value={x.start} onChange={(e) => act.setSchedule(x.dentistId, x.branchId, { start: e.target.value })}>{HOURS.filter((h) => h < x.end).map((h) => <option key={h}>{h}</option>)}</select>
              {" – "}<select aria-label={"Дуусах: " + uname(x.dentistId) + ", " + bname(x.branchId)} value={x.end} onChange={(e) => act.setSchedule(x.dentistId, x.branchId, { end: e.target.value })}>{HOURS.filter((h) => h > x.start).map((h) => <option key={h}>{h}</option>)}</select></td></tr>
        ))}</tbody></table>
      <h3 style={{ padding: "16px 0 8px" }}>Баярын өдөр</h3>
      <div className="list">{s.holidays.map((h) => <div key={h.date} className="item"><div className="grow"><b>{h.date}</b><small>{h.name}</small></div><button className="btn sm ghost" onClick={() => act.delHoliday(h.date)}>Хасах</button></div>)}
        {s.holidays.length === 0 && <div className="empty">Баярын өдөр оруулаагүй.</div>}</div>
      <div className="flex" style={{ marginTop: 8 }}>
        <input type="date" aria-label="Баярын огноо" value={hd.date} onChange={(e) => setHd({ ...hd, date: e.target.value })} />
        <input aria-label="Баярын нэр" placeholder="Нэр" value={hd.name} onChange={(e) => setHd({ ...hd, name: e.target.value })} />
        <button className="btn sm" disabled={!hd.date || !hd.name.trim()} onClick={() => { act.addHoliday(hd.date, hd.name.trim()); setHd({ date: "", name: "" }); }}>Нэмэх</button>
      </div>
      <p className="hint" style={{ padding: "8px 0 0" }}>Хуваарь, баярын өдрөөс гадуур цаг өгөхгүй. Өмнө өгсөн цаг хэвээр үлдэнэ.</p>
    </div>
  );
}

/* Эмнэлгийн ажлын цаг: системийн админ засна (эзэмшигч, 12-26) / Clinic opening hours, edited by the system admin */
const CLOCK = Array.from({ length: 31 }, (_, i) => String(7 + Math.floor(i / 2)).padStart(2, "0") + (i % 2 ? ":30" : ":00"));
function ClinicHours() {
  const { s, act } = useApp();
  return (
    <div className="panel" style={{ overflow: "hidden" }}>
      <h3 style={{ paddingBottom: 8 }}>Эмнэлгийн ажлын цаг</h3>
      <table className="tbl"><thead><tr><th>Гараг</th><th>Нээх</th><th>Хаах</th></tr></thead>
        <tbody>{[1, 2, 3, 4, 5, 6, 0].map((d) => {
          const [o, c] = s.clinicHours[d];
          return (
            <tr key={d}><td>{["Ням", "Даваа", "Мягмар", "Лхагва", "Пүрэв", "Баасан", "Бямба"][d]}</td>
              <td className="keep"><select aria-label={"Нээх цаг: " + WD[d]} value={o} onChange={(e) => act.setClinicHours(d, e.target.value, c)}>{CLOCK.filter((h) => h < c).map((h) => <option key={h}>{h}</option>)}</select></td>
              <td className="keep"><select aria-label={"Хаах цаг: " + WD[d]} value={c} onChange={(e) => act.setClinicHours(d, o, e.target.value)}>{CLOCK.filter((h) => h > o).map((h) => <option key={h}>{h}</option>)}</select></td></tr>
          );
        })}</tbody></table>
      <p className="hint" style={{ padding: "8px 0 0" }}>Цаг захиалга, хуваарийн хүснэгт энэ цагийг дагана. Өмнө өгсөн цаг хэвээр үлдэнэ.</p>
    </div>
  );
}

export function Settings() {
  const { s, role, can } = useApp();
  if (role === "head_dentist") return (
    <>
      <div className="head"><div><h1>Тохиргоо</h1><p>Үнийн жагсаалт, эмчийн хуваарь.</p></div></div>
      <Prices />
      <div style={{ marginTop: 16 }}><Schedules /></div>
    </>
  );
  return (
    <>
      <div className="head"><div><h1>Тохиргоо</h1><p>{role === "sysadmin" ? "Хэрэглэгч, салбар, аудит. Өвчтөний мэдээлэл энэ эрхэд харагдахгүй." : "Ажилтан, салбар, аудитын бүртгэл."}</p></div></div>
      {can.hours && <div style={{ marginBottom: 16 }}><ClinicHours /></div>}
      <div className="cols">
        <div className="panel" style={{ overflow: "hidden" }}>
          <h3 style={{ paddingBottom: 8 }}>Ажилтан</h3>
          <table className="tbl"><thead><tr><th>Нэр</th><th>Эрх</th><th>Салбар</th></tr></thead>
            <tbody>{STAFF.map((u) => <tr key={u.id}><td><div className="flex" style={{ flexWrap: "nowrap" }}><div className="av">{initials(u.name)}</div><b style={{ fontWeight: 600 }}>{u.name}</b></div></td><td className="keep"><Chip tone="peri">{ROLES[u.role].label}</Chip></td><td className="keep">{u.role === "manager" ? "Бүх салбар" : u.branches.map(bname).join(", ") || "Байхгүй"}</td></tr>)}</tbody></table>
        </div>
        <div className="panel"><h3>Аудитын бүртгэл</h3>
          <div className="list" style={{ marginTop: 8 }}>
            {s.audit.length === 0 && <div className="empty">Энэ сессэд үйлдэл хийгдээгүй. Өөр эрхээр орж цаг нэмэх, төлбөр авах зэргийг хийгээд буцаж ирээрэй.</div>}
            {s.audit.slice(0, 14).map((l) => <div className="item" key={l.id}><span className="hint" style={{ width: 40 }}>{l.at}</span><div className="grow"><b>{l.action}</b><small>{uname(l.by)}, {l.table}</small></div></div>)}
          </div>
        </div>
      </div>
      {can.prices && <div style={{ marginTop: 16 }}><Prices /></div>}
    </>
  );
}
