import React from "react";
import { useApp } from "../context.js";
import { TODAY } from "../data.js";
import { Chip } from "../ui.jsx";
import { fmt, invTotal, uname } from "../utils.js";

/* ═══════════ ӨНӨӨДРИЙН ҮЗЛЭГИЙН АЛХАМ (самбар, картад хоёуланд) ═══════════ */
export function VisitCard({ id }) {
  const { s, me, role, can, act, setModal, invStatus, paidOf, isDentist } = useApp();
  const today = s.appts.find((a) => a.patientId === id && a.date === TODAY && !["cancelled", "no_show"].includes(a.status));
  if (!today || role === "radiologist") return null;
  const inv = s.invoices.find((i) => i.apptId === today.id);
  const paid = inv && invStatus(inv) === "paid";
  const stage = today.status === "confirmed" ? 0 : today.status === "arrived" ? 1 : !paid ? 2 : 3;
  return (
    <div className="visit">
      <b>Өнөөдөр {today.time}, {uname(today.dentistId)}</b>
      <div className="steps">{["Баталгаажсан", "Ирсэн", "Үзлэг дууссан", "Төлсөн"].map((t, i) => <div key={t} className={i < stage || stage === 3 ? "done" : i === stage ? "cur" : ""}>{t}</div>)}</div>
      <div className="flex">
        {stage === 0 && can.desk && <><button className="btn sm pri" onClick={() => act.apptStatus(today.id, "arrived")}>Ирснийг тэмдэглэх</button><button className="btn sm ghost warn" onClick={() => act.apptStatus(today.id, "no_show")}>Ирээгүй</button><button className="btn sm ghost warn" onClick={() => act.apptStatus(today.id, "cancelled")}>Цуцлах</button></>}
        {stage <= 1 && isDentist && today.dentistId === me.id && <button className="btn sm pri" onClick={() => act.startVisit(today)}>Үзлэг эхлүүлэх</button>}
        {stage === 0 && role === "manager" && <span className="hint">Ресепшн ирснийг тэмдэглэнэ.</span>}
        {stage === 1 && !(isDentist && today.dentistId === me.id) && <span className="hint">Эмч үзлэгээ баталгаажуулмагц нэхэмжлэх гарна.</span>}
        {stage === 2 && inv && can.takePay && <button className="btn sm pri" onClick={() => setModal({ type: "pay", id: inv.id })}>Төлбөр авах, {fmt(invTotal(inv) - paidOf(inv.id))}</button>}
        {stage === 2 && !(inv && can.takePay) && <span className="hint">{inv ? "Кассын төлбөр хүлээгдэж байна." : "Нэхэмжлэх хараахан үүсээгүй."}</span>}
        {stage === 3 && <Chip tone="ok" dot>Төлбөр дууссан{inv.ebarimt === "issued" ? ", И-Баримт олгосон" : ""}</Chip>}
      </div>
    </div>
  );
}

export function InvChip({ inv }) {
  const { invStatus } = useApp(); const st = invStatus(inv);
  return st === "paid" ? <Chip tone="ok" dot>{inv.ebarimt === "issued" ? "Төлсөн, баримттай" : inv.ebarimt === "pending" ? "Төлсөн, баримт илгээж байна" : "Төлсөн"}</Chip>
    : st === "partial" ? <Chip tone="gold" dot>Хэсэгчлэн төлсөн</Chip> : <Chip tone="pink" dot>Төлөгдөөгүй</Chip>;
}
