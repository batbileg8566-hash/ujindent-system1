import React, { useState } from "react";
import { useApp } from "../context.js";
import { TODAY, WEB_SVC, dayISO, dayLabel } from "../data.js";
import { Fld } from "../ui.jsx";
import { bname, hoursOf, phoneFmt, slotsFor } from "../utils.js";

/* ═══════════ ЦАГ НЭМЭХ ЦОНХ ═══════════ */
export function ApptModal({ m }) {
  const { s, me, role, act, setModal, wb, myBranches, dentists } = useApp();
  const req = m.req;
  const match = req ? s.patients.filter((p) => p.phone === req.phone) : [];
  const [f, setF] = useState({
    patientId: m.patientId || (req ? match[0]?.id || "new" : s.patients[0].id),
    dentistId: role === "dentist" ? me.id : m.dentistId || dentists[0]?.id || "",
    date: m.date || req?.date || TODAY, time: m.time || req?.time || "12:00", dur: 30, branchId: req?.branchId || wb, type: req ? WEB_SVC[req.service] : "Үзлэг",
  });
  const [err, setErr] = useState("");
  const set = (k) => (e) => { setErr(""); setF({ ...f, [k]: e.target.value }); };
  const days = Array.from({ length: 10 }, (_, i) => dayISO(i)); /* Өдөр бүр ажиллана (1Б) / Open every day */
  if (!days.includes(f.date)) days.unshift(f.date);
  /* Өдөр, салбар, ажлын цаг солигдоход хуучин цаг хүчингүй бол эхний боломжит цагийг авна
     When the day, branch or hours change and the chosen time no longer fits, take the first valid one */
  const slots = slotsFor(hoursOf(s.clinicHours, f.branchId, f.date));
  const time = slots.includes(f.time) ? f.time : slots[0] || "";
  const choices = dentists.filter((d) => d.branches.includes(f.branchId));
  const dentistId = choices.some((d) => d.id === f.dentistId) || role === "dentist" ? f.dentistId : choices[0]?.id || "";
  const none = !dentistId;
  const submit = () => { if (none) return; const e = act.addAppt({ ...f, time, dentistId }, req); if (e) setErr(e); };
  return (
    <>
      <div className="scrim top" onClick={() => setModal(null)} />
      <div className="modal" role="dialog" aria-modal="true" aria-label="Цаг нэмэх">
        <button className="x" onClick={() => setModal(null)} aria-label="Хаах">×</button>
        <h2>{req ? "Хүсэлтийг цаг болгох" : "Цаг нэмэх"}</h2>
        {req && <p className="hint">{req.name}, {phoneFmt(req.phone)}. {WEB_SVC[req.service]}.</p>}
        <Fld label="Өвчтөн">
          <select value={f.patientId} onChange={set("patientId")}>
            {req && match.map((p) => <option key={p.id} value={p.id}>Бүртгэлтэй: {p.name} ({p.no})</option>)}
            {req && <option value="new">Шинэ өвчтөн: {req.name}</option>}
            {!req && s.patients.map((p) => <option key={p.id} value={p.id}>{p.name} ({phoneFmt(p.phone)})</option>)}
          </select>
        </Fld>
        {req && match.length > 0 && <p className="hint">Утас таарсан ч автоматаар нэгтгэхгүй. Нэг дугаарыг гэр бүлээрээ хэрэглэдэг тул та сонгоно.</p>}
        <div className="row">
          <Fld label="Эмч"><select value={dentistId} onChange={set("dentistId")} disabled={role === "dentist" || none}>{none && <option value="">Идэвхтэй эмч алга</option>}{choices.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></Fld>
          <Fld label="Төрөл"><select value={f.type} onChange={set("type")}>{["Үзлэг", "Ломбо", "Сувгийн эмчилгээ", "Цэвэрлэгээ", "Хүүхдийн үзлэг", "Шүд авалт", "Бүрээс", ...Object.values(WEB_SVC)].filter((v, i, a) => a.indexOf(v) === i).map((t) => <option key={t}>{t}</option>)}</select></Fld>
        </div>
        <div className="row">
          <Fld label="Өдөр"><select value={f.date} onChange={set("date")}>{days.map((d) => <option key={d} value={d}>{dayLabel(d)}</option>)}</select></Fld>
          <Fld label="Эхлэх цаг"><select value={time} onChange={set("time")}>{slots.map((t) => <option key={t}>{t}</option>)}</select></Fld>
          <Fld label="Үргэлжлэх"><select value={f.dur} onChange={set("dur")}>{[30, 45, 60, 90].map((d) => <option key={d} value={d}>{d} минут</option>)}</select></Fld>
        </div>
        {myBranches.length > 1 && <Fld label="Салбар"><select value={f.branchId} onChange={set("branchId")}>{myBranches.map((b) => <option key={b} value={b}>{bname(b)}</option>)}</select></Fld>}
        {none && <div className="err" role="alert">{bname(f.branchId)} салбарт идэвхтэй эмч алга. Админ эмчийг идэвхжүүлэх эсвэл өөр салбар сонгоно уу.</div>}
        {err && <div className="err" role="alert">{err}</div>}
        <div className="acts"><button className="btn" onClick={() => setModal(null)}>Болих</button><button className="btn pri" onClick={submit} disabled={none}>Цаг баталгаажуулах</button></div>
      </div>
    </>
  );
}
