import React, { useEffect } from "react";
import { VisitCard } from "../components/VisitCard.jsx";
import { useApp } from "../context.js";
import { TODAY, dayLabel, nice, svc } from "../data.js";
import { Icon, Lock } from "../ui.jsx";
import { age, fmt, initials, invTotal, phoneFmt } from "../utils.js";

/* ═══════════ ӨВЧТӨНИЙ ТОВЧ САМБАР ═══════════ */
export function PatientDrawer({ id }) {
  const { s, role, can, act, patient, setDrawer, setModal, openPatient, paidOf, price } = useApp();
  const p = patient(id); if (!p) return null;
  const next = s.appts.filter((a) => a.patientId === id && a.date >= TODAY && a.status === "confirmed").sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];
  const due = s.invoices.filter((i) => i.patientId === id).reduce((t, i) => t + Math.max(0, invTotal(i) - paidOf(i.id)), 0);
  const plans = s.plans.filter((t) => t.patientId === id && t.status === "planned");
  const clinical = can.clinical(id);
  useEffect(() => { if (clinical) act.readClinical(id); }, [id]);
  return (
    <>
      <div className="scrim" onClick={() => setDrawer(null)} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={p.name}>
        <div className="dhead">
          <button className="x" onClick={() => setDrawer(null)} aria-label="Хаах">×</button>
          <div className="flex" style={{ flexWrap: "nowrap", gap: 12, paddingRight: 36 }}><div className="av lg">{initials(p.name)}</div><div><h2>{p.name}</h2><div className="hint">{p.no}{p.dob ? `, ${age(p.dob)} настай` : ""}</div></div></div>
        </div>
        <div className="dbody">
          {(clinical || role === "radiologist") && p.allergy && <div className="alert"><Icon n="warn" />Харшил: {p.allergy}</div>}
          <VisitCard id={id} />
          <dl className="kv">
            {role !== "radiologist" && <><dt>Утас</dt><dd>{phoneFmt(p.phone)}</dd></>}
            {role !== "radiologist" && <><dt>Дараагийн цаг</dt><dd>{next ? `${dayLabel(next.date)} ${next.time}` : "Байхгүй"}{next && can.cancel(next) && <> <button className="btn sm ghost warn" onClick={() => act.cancelAppt(next.id)}>Цаг цуцлах</button></>}</dd></>}
            <dt>Сүүлийн үзлэг</dt><dd>{p.last ? nice(p.last) : "Үзүүлээгүй"}</dd>
            {can.billing && <><dt>Төлөх үлдэгдэл</dt><dd style={{ color: due ? "var(--pink-deep)" : undefined }}>{fmt(due)}</dd></>}
            {clinical && <><dt>Төлөвлөсөн эмчилгээ</dt><dd>{plans.length ? `${plans.length}, ${fmt(plans.reduce((t, x) => t + price(x.serviceId), 0))}` : "Байхгүй"}</dd></>}
          </dl>
          {!clinical && role !== "radiologist" && <Lock>{role === "dentist" ? "Танд энэ өвчтөнтэй цаг байхгүй тул эмчилгээний түүх нээгдэхгүй." : "Онош, рентген таны эрхэд харагдахгүй."}</Lock>}
        </div>
        <div className="dfoot">
          <button className="btn pri" onClick={() => openPatient(id)}>Картыг нээх</button>
          {can.book && <button className="btn" onClick={() => setModal({ type: "appt", patientId: id })}>Цаг өгөх</button>}
        </div>
      </aside>
    </>
  );
}
