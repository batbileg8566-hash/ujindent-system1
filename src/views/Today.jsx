import React, { useState } from "react";
import { useApp } from "../context.js";
import { AST, TODAY, dayLabel, iso } from "../data.js";
import { Chip } from "../ui.jsx";
import { ROW, fmt, fromMin, hoursOf, initials, invTotal, slotsFor, toMin, uname } from "../utils.js";

/* ═══════════ ХУВААРЬ ═══════════ */
export function Today() {
  const { s, me, role, can, inBr, day, setDay, patient, setDrawer, setModal, invStatus, go, act, br, isDentist, dentists } = useApp();
  const hrs = hoursOf(s.clinicHours, br, day), SLOTS = slotsFor(hrs), T0 = toMin(hrs[0]);
  const [drag, setDrag] = useState(null); const [over, setOver] = useState(null);
  const appts = s.appts.filter((a) => a.date === day && inBr(a) && (role !== "dentist" || a.dentistId === me.id));
  /* Идэвхгүй болсон эмчийн өмнө өгсөн цаг хуваарьт үлдэж, өөр эмчид чирж шилжүүлнэ; автоматаар цуцлахгүй
     A deactivated dentist's existing bookings stay on the schedule for reassignment by drag; never auto-cancelled */
  const gone = s.staff.filter((u) => !u.active && appts.some((a) => a.dentistId === u.id && !["cancelled", "no_show"].includes(a.status)));
  const cols = role === "dentist" ? [me] : [...dentists.filter((d) => br === "all" || d.branches.includes(br)), ...gone];
  const shift = (n) => { const d = new Date(day + "T00:00:00"); d.setDate(d.getDate() + n); setDay(iso(d)); };
  const now = new Date(), nowMin = now.getHours() * 60 + now.getMinutes(), showNow = day === TODAY && nowMin > T0 && nowMin < toMin(hrs[1]);
  const live = appts.filter((a) => !["cancelled", "no_show"].includes(a.status));
  const waiting = appts.filter((a) => a.status === "arrived").sort((a, b) => (a.arrivedAt || 0) - (b.arrivedAt || 0));
  const newReq = s.requests.filter((r) => inBr(r) && r.status === "new");
  const unpaid = s.invoices.filter((i) => inBr(i) && invStatus(i) !== "paid");
  const wait = (a) => Math.max(0, Math.round((Date.now() - (a.arrivedAt || Date.now())) / 60000));
  const load = (d) => Math.round(live.filter((a) => a.dentistId === d.id).reduce((t, a) => t + a.dur, 0) / (toMin(hrs[1]) - T0) * 100);
  const drop = (d, t) => { if (drag) act.moveAppt(drag, d.id, t); setDrag(null); setOver(null); };
  return (
    <>
      <div className="head">
        <div><h1>{dayLabel(day)}</h1><p>{live.length} цаг, {waiting.length} хүлээж буй, {live.filter((a) => a.status === "completed").length} дууссан{can.desk ? ". Цагийг чирж зөөнө." : ""}</p></div>
        <div className="seg">
          <button onClick={() => shift(-1)} aria-label="Өмнөх өдөр">‹</button>
          <button className={day === TODAY ? "on" : ""} onClick={() => setDay(TODAY)}>Өнөөдөр</button>
          <button onClick={() => shift(1)} aria-label="Дараагийн өдөр">›</button>
        </div>
      </div>
      <div className="cols">
        <div className="panel" style={{ overflowX: "auto" }}>
          <div className="sched" style={{ gridTemplateColumns: `52px repeat(${cols.length}, minmax(160px,1fr))`, minWidth: 52 + cols.length * 160 }}>
            <div className="hd tcol" />
            {cols.map((d) => <div key={d.id} className="hd" style={d.active ? undefined : { opacity: 0.6 }}><div className="av">{initials(d.name)}</div><div className="grow"><b>{d.name}</b><small>{d.active ? d.title : "Идэвхгүй. Цагийг өөр эмч рүү чирж шилжүүлнэ"}</small><div className="meter" title={"Ачаалал " + load(d) + "%"}><i style={{ width: load(d) + "%" }} /></div></div></div>)}
            <div className="tcol">{SLOTS.map((t) => <div key={t} className="t">{t.endsWith("00") ? t : ""}</div>)}</div>
            {cols.map((d) => (
              <div key={d.id} className="col">
                {SLOTS.map((t) => can.book && d.active
                  ? <button key={t} className={"slot can" + (over === d.id + t ? " over" : "")} aria-label={`${d.name}, ${t} цаг нэмэх`} onClick={() => setModal({ type: "appt", dentistId: d.id, time: t, date: day })}
                      onDragOver={(e) => { if (drag) { e.preventDefault(); setOver(d.id + t); } }} onDragLeave={() => setOver(null)} onDrop={(e) => { e.preventDefault(); drop(d, t); }}>{over === d.id + t ? t + " руу зөөх" : ""}</button>
                  : <div key={t} className="slot" />)}
                {showNow && <div className="now" style={{ top: (nowMin - T0) / 30 * ROW }} />}
                {appts.filter((a) => a.dentistId === d.id).map((a) => (
                  <button key={a.id} className={"ap " + a.status + (drag === a.id ? " drag" : "")} style={{ top: (toMin(a.time) - T0) / 30 * ROW + 2, height: a.dur / 30 * ROW - 4 }}
                    draggable={can.move(a) && a.status === "confirmed"} onDragStart={(e) => { e.dataTransfer.setData("text/plain", a.id); e.dataTransfer.effectAllowed = "move"; setDrag(a.id); }} onDragEnd={() => { setDrag(null); setOver(null); }}
                    onClick={() => setDrawer(a.patientId)}>
                    <b>{patient(a.patientId)?.name}</b>
                    <span>{a.time}–{fromMin(toMin(a.time) + a.dur)}, {a.type}</span>
                    {a.dur > 30 && <em>{a.status === "arrived" ? `${wait(a)} мин хүлээж байна` : AST[a.status][0]}</em>}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: "grid", gap: 16 }}>
          <div className="panel">
            <h3>Хүлээлгийн өрөө</h3>
            <div className="list" style={{ marginTop: 8 }}>
              {waiting.length === 0 && <div className="empty">Хүлээж буй өвчтөн алга.</div>}
              {waiting.map((a) => (
                <div className="item" key={a.id}>
                  <div className="av">{initials(patient(a.patientId).name)}</div>
                  <div className="grow"><button className="link" onClick={() => setDrawer(a.patientId)}>{patient(a.patientId).name}</button><small>{uname(a.dentistId)}, {a.time}{a.tablet ? ". Таблетаар бүртгүүлсэн" : ""}</small></div>
                  {isDentist && a.dentistId === me.id ? <button className="btn sm pri" onClick={() => act.startVisit(a)}>Үзлэг эхлүүлэх</button> : <Chip tone={wait(a) >= 15 ? "pink" : "gold"}>{wait(a)} мин</Chip>}
                </div>
              ))}
            </div>
          </div>
          {can.billing && (
            <div className="panel">
              <h3>Хийх ажил</h3>
              <div className="list" style={{ marginTop: 8 }}>
                {newReq.length > 0 && <div className="item"><div className="grow"><b>{newReq.length} вэб хүсэлт</b><small>Утсаар баталгаажуулаагүй</small></div><button className="btn sm" onClick={() => go("requests")}>Нээх</button></div>}
                {unpaid.map((i) => (
                  <div className="item" key={i.id}>
                    <div className="grow"><button className="link" onClick={() => setDrawer(i.patientId)}>{patient(i.patientId).name}</button><small>Төлөгдөөгүй, {fmt(invTotal(i))}</small></div>
                    {can.takePay ? <button className="btn sm pri" onClick={() => setModal({ type: "pay", id: i.id })}>Төлбөр авах</button> : <button className="btn sm" onClick={() => go("billing")}>Харах</button>}
                  </div>
                ))}
                {!newReq.length && !unpaid.length && <div className="empty">Бүгд цэгцтэй.</div>}
              </div>
            </div>
          )}
          <div className="flex" style={{ padding: "0 4px" }}><Chip tone="peri" dot>Баталгаажсан</Chip><Chip tone="gold" dot>Ирсэн</Chip><Chip tone="ok" dot>Дууссан</Chip></div>
        </div>
      </div>
    </>
  );
}
