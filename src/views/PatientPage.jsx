import React, { useEffect, useState } from "react";
import { Odonto } from "../components/Odonto.jsx";
import { InvChip, VisitCard } from "../components/VisitCard.jsx";
import { useApp } from "../context.js";
import { AST, COND, TODAY, dayLabel, nice, svc } from "../data.js";
import { Chip, Fld, Icon, Lock, Switch } from "../ui.jsx";
import { age, bname, fmt, initials, invTotal, phoneFmt, recTitle, uname } from "../utils.js";
import { XrayThumb } from "../views/Xray.jsx";

/* Ахлах эмчийн хяналтын тэмдэглэл, эх тэмдэглэл өөрчлөгдөхгүй / Head dentist's review remark; the note itself never changes */
function Review({ id }) {
  const { act } = useApp();
  const [t, setT] = useState("");
  return (
    <div className="flex" style={{ marginTop: 6, flexWrap: "nowrap" }}>
      <input aria-label="Хяналтын тэмдэглэл" value={t} onChange={(e) => setT(e.target.value)} placeholder="Хяналтын тэмдэглэл" />
      <button className="btn sm" disabled={!t.trim()} onClick={() => { act.reviewRecord(id, t.trim()); setT(""); }}>Хянасан</button>
    </div>
  );
}

/* Баталгаажсан тэмдэглэлд засвар: шинэ мөр, шалтгаантай / Correcting a signed note: a new row with a reason */
function Amend({ r }) {
  const { act } = useApp();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ dx: r.dx, note: "", reason: "" }), [err, setErr] = useState("");
  if (!open) return <button className="btn sm ghost" style={{ marginTop: 6 }} onClick={() => setOpen(true)}>Засвар нэмэх</button>;
  return (
    <div style={{ display: "grid", gap: 6, marginTop: 6 }}>
      <input aria-label="Засварын онош" value={f.dx} onChange={(e) => setF({ ...f, dx: e.target.value })} />
      <input aria-label="Засварын тэмдэглэл" placeholder="Тэмдэглэл" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />
      <input aria-label="Засварын шалтгаан" placeholder="Шалтгаан (заавал)" value={f.reason} onChange={(e) => { setErr(""); setF({ ...f, reason: e.target.value }); }} />
      {err && <div className="err" role="alert">{err}</div>}
      <div className="flex"><button className="btn sm" onClick={() => { const e = act.amendRecord(r.id, f.dx, f.note, f.reason); if (e) setErr(e); else setOpen(false); }}>Засвар хадгалах</button><button className="btn sm ghost" onClick={() => setOpen(false)}>Болих</button></div>
      <span className="hint">Эх тэмдэглэл өөрчлөгдөхгүй. Засвар таны нэр, өнөөдрийн огноотой шинэ мөрөөр орно.</span>
    </div>
  );
}

/* ═══════════ ӨВЧТӨНИЙ КАРТ ═══════════ */
export function PatientPage() {
  const { s, me, role, can, act, pid, patient, go, setModal, paidOf, price } = useApp();
  const p = patient(pid);
  const clinical = can.clinical(pid), xok = can.xray(pid), desk = can.billing;
  useEffect(() => { if (clinical) act.readClinical(pid); }, [pid]);
  const tabs = [["over", "Тойм"], role !== "radiologist" && ["chart", "Шүдний зураглал"], ["xray", "Рентген"], desk && ["bill", "Төлбөр"], desk && ["msg", "Мэдэгдэл"]].filter(Boolean);
  const [tab, setTab] = useState(role === "radiologist" ? "xray" : "over");
  if (!p) return null;
  const appts = s.appts.filter((a) => a.patientId === pid);
  const next = s.appts.filter((a) => a.patientId === pid && a.date >= TODAY && a.status === "confirmed").sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];
  const recs = s.records.filter((r) => r.patientId === pid && r.status === "signed");
  const plans = s.plans.filter((t) => t.patientId === pid && t.status !== "removed");
  const consults = s.consults.filter((c) => c.patientId === pid);
  const invs = s.invoices.filter((i) => i.patientId === pid);
  const xr = s.xrays.filter((x) => x.patientId === pid);
  const sms = s.sms.filter((x) => x.patientId === pid);
  const due = invs.reduce((t, i) => t + Math.max(0, invTotal(i) - paidOf(i.id)), 0);
  const events = [
    ...(role !== "radiologist" ? appts.map((a) => ({ d: a.date + " " + a.time, t: `Цаг: ${a.type}`, x: `${AST[a.status][0]}, ${uname(a.dentistId)}, ${bname(a.branchId)}`, c: "var(--peri)" })) : []),
    ...(clinical ? recs.map((r) => ({ d: r.date + " 23", t: recTitle(r), x: r.dx, c: COND[r.cond].c })) : []),
    ...(desk ? invs.map((i) => ({ d: i.date + " 24", t: `Нэхэмжлэх ${fmt(invTotal(i))}`, x: i.items.map((x) => svc(x.serviceId).name).join(", "), c: "var(--ok)" })) : []),
    ...(desk ? sms.map((m) => ({ d: m.date + " 08", t: "SMS илгээсэн", x: m.kind, c: "var(--spark)" })) : []),
  ].sort((a, b) => b.d.localeCompare(a.d));
  return (
    <>
      <button className="btn ghost sm" onClick={() => go("patients")} style={{ marginBottom: 10, marginLeft: -8 }}>‹ Өвчтөний жагсаалт</button>
      <div className="head" style={{ marginBottom: 0 }}>
        <div className="flex" style={{ gap: 14, flexWrap: "nowrap" }}>
          <div className="av lg">{initials(p.name)}</div>
          <div><h1>{p.name}</h1><p className="flex" style={{ gap: 6 }}><Chip>{p.no}</Chip>{p.dob && <Chip>{age(p.dob)} настай</Chip>}{role !== "radiologist" && <Chip>{phoneFmt(p.phone)}</Chip>}</p></div>
        </div>
        <div className="flex">
          {can.book && <button className="btn pri" onClick={() => setModal({ type: "appt", patientId: pid })}><Icon n="plus" />Цаг өгөх</button>}
          {can.orderXray(pid) && <button className="btn" onClick={() => setModal({ type: "xray", patientId: pid })}>Рентген захиалах</button>}
        </div>
      </div>
      <div className="tabs" role="tablist">{tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>)}</div>
      {(clinical || role === "radiologist") && p.allergy && <div className="alert" style={{ marginBottom: 16 }}><Icon n="warn" />Харшил: {p.allergy}</div>}

      {tab === "over" && (
        <div className="cols">
          <div style={{ display: "grid", gap: 16 }}>
            <VisitCard id={pid} />
            <div className="panel"><h3>Үйл явдал</h3>
              {events.length ? <div className="tl">{events.map((e, i) => <div key={i}><i style={{ background: e.c }} /><div><b style={{ fontWeight: 600 }}>{e.t}</b><small>{nice(e.d.slice(0, 10))}. {e.x}</small></div></div>)}</div> : <div className="empty">Бүртгэл алга.</div>}
            </div>
          </div>
          <div className="panel pad">
            <dl className="kv">
              <dt>Сүүлийн үзлэг</dt><dd>{p.last ? nice(p.last) : "Үзүүлээгүй"}</dd>
              <dt>Нийт цаг</dt><dd>{appts.length}</dd>
              {role !== "radiologist" && <><dt>Дараагийн цаг</dt><dd>{next ? `${dayLabel(next.date)} ${next.time}` : "Байхгүй"}{next && can.cancel(next) && <> <button className="btn sm ghost warn" onClick={() => act.cancelAppt(next.id)}>Цаг цуцлах</button></>}</dd></>}
              {desk && <><dt>Төлөх үлдэгдэл</dt><dd style={{ color: due ? "var(--pink-deep)" : undefined }}>{fmt(due)}</dd></>}
              {clinical && <><dt>Төлөвлөсөн эмчилгээ</dt><dd>{plans.filter((t) => t.status === "planned").length}</dd></>}
              <dt>Дахин дуудлага</dt><dd>{p.recallMonths} сар тутам</dd>
            </dl>
            {can.recall(pid) && <div style={{ marginTop: 12 }}><Fld label="Дахин дуудлагын хугацаа (эмч тохируулна)"><select value={p.recallMonths} onChange={(e) => act.setRecall(pid, Number(e.target.value))}>{[3, 4, 6, 9, 12].map((m) => <option key={m} value={m}>{m} сар</option>)}</select></Fld></div>}
            {!clinical && role !== "radiologist" && <div style={{ marginTop: 12 }}><Lock>{role === "dentist" ? "Танд энэ өвчтөнтэй цаг байхгүй тул эмчилгээний түүх нээгдэхгүй." : "Онош, эмчилгээний тэмдэглэл таны эрхэд харагдахгүй."}</Lock></div>}
          </div>
        </div>
      )}
      {tab === "chart" && (clinical ? (
        <div className="cols">
          <div style={{ display: "grid", gap: 16 }}>
            <div className="panel pad"><Odonto recs={recs} /></div>
            <div className="panel pad"><b>Тэмдэглэл</b>
              <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
                {recs.length === 0 && <p className="hint">Тэмдэглэл алга.</p>}
                {[...recs].reverse().map((r) => <div className="rec" key={r.id} style={{ borderLeftColor: COND[r.cond].c }}><b>{recTitle(r)}</b><div>{r.dx}{r.note ? ". " + r.note : ""}</div><small>{nice(r.date)}, {uname(r.dentistId)}, {bname(r.branchId)}</small>
                  {r.amendsId && <div className="hint">Засвар, шалтгаан: {r.reason}</div>}
                  {recs.some((x) => x.amendsId === r.id) && <div className="hint">Энэ тэмдэглэлд засвар орсон. Эх нь хэвээр.</div>}
                  {s.reviews.filter((v) => v.recordId === r.id).map((v) => <div key={v.id} className="hint">Хяналт, {uname(v.by)}: {v.note}</div>)}
                  {can.review && r.dentistId !== me.id && <Review id={r.id} />}
                  {can.amend(r) && <Amend r={r} />}</div>)}
              </div>
            </div>
            {/* Ахлах эмчийн зөвлөгөө, баталгаажсаны дараа ирсэн хариу ч энд / Head dentist consults, including replies that came after signing */}
            {consults.length > 0 && <div className="panel pad"><b>Ахлах эмчийн зөвлөгөө</b>
              <div style={{ display: "grid", gap: 8, marginTop: 10 }}>{consults.map((c) => (
                <div key={c.id} className="rec"><b>{uname(c.from)}: {c.note}</b><div>{c.status === "open" ? "Хариу хүлээж байна" : `${uname(c.by)}: ${c.answer}`}</div>
                  <small>{s.visits.find((v) => v.id === c.visitId)?.status === "signed" ? "Үзлэг баталгаажсан. Хариу эх тэмдэглэлийг өөрчлөхгүй." : "Үзлэг нээлттэй."}</small></div>
              ))}</div>
            </div>}
          </div>
          <div className="panel"><h3>Эмчилгээний төлөвлөгөө</h3>
            <div className="list" style={{ marginTop: 8 }}>
              {plans.length === 0 && <div className="empty">Төлөвлөсөн эмчилгээ алга. Үзлэгийн үед "Дараа хийх" гэж нэмнэ.</div>}
              {plans.map((t) => <div className="item" key={t.id}><div className="grow"><b>{svc(t.serviceId).name}</b><small>Шүд {t.tooth}, {fmt(price(t.serviceId))}</small></div>{t.status === "done" ? <Chip tone="ok" dot>Хийсэн</Chip> : <><Chip tone="gold" dot>Төлөвлөсөн</Chip>{can.plan(pid) && <button className="btn sm ghost warn" onClick={() => act.delPlan(t.id)}>Хасах</button>}</>}</div>)}
              {plans.some((t) => t.status === "planned") && <div className="item"><div className="grow"><b>Үлдсэн төсөв</b></div><b className="serif" style={{ fontWeight: 400, fontSize: 18 }}>{fmt(plans.filter((t) => t.status === "planned").reduce((a, t) => a + price(t.serviceId), 0))}</b></div>}
            </div>
          </div>
        </div>
      ) : <Lock>{role === "dentist" ? "Танд энэ өвчтөнтэй цаг байхгүй тул зураглал нээгдэхгүй." : "Шүдний зураглал, онош таны эрхэд харагдахгүй."}</Lock>)}
      {tab === "xray" && (xok ? (xr.length ? <div className="xgrid">{xr.map((x) => <XrayThumb key={x.id} x={x} />)}</div> : <div className="panel"><div className="empty">Рентген зураг алга.</div></div>) : <Lock>Рентген зураг таны эрхэд харагдахгүй.</Lock>)}
      {tab === "bill" && (
        <div className="panel" style={{ overflow: "hidden" }}>
          <table className="tbl"><thead><tr><th>Огноо</th><th>Төлөв</th><th>Үйлчилгээ</th><th className="num">Нийт</th><th className="num">Төлсөн</th><th /></tr></thead>
            <tbody>{invs.map((i) => <tr key={i.id}><td>{nice(i.date)}</td><td className="keep"><InvChip inv={i} /></td><td>{i.items.map((x) => svc(x.serviceId).name).join(", ")}</td><td className="num">{fmt(invTotal(i))}</td><td className="num">{fmt(paidOf(i.id))}</td><td className="keep num">{paidOf(i.id) < invTotal(i) && can.takePay && <button className="btn sm pri" onClick={() => setModal({ type: "pay", id: i.id })}>Төлбөр авах</button>}</td></tr>)}</tbody></table>
          {invs.length === 0 && <div className="empty">Нэхэмжлэх алга.</div>}
        </div>
      )}
      {tab === "msg" && (
        <div className="cols">
          <div className="panel"><h3>Илгээсэн мэдэгдэл</h3>
            <div className="list" style={{ marginTop: 8 }}>
              {sms.length === 0 && <div className="empty">Мэдэгдэл илгээгээгүй.</div>}
              {[...sms].reverse().map((m, i) => <div className="item" key={i}><div className="grow"><b>{m.kind}</b><small>SMS, {nice(m.date)}</small></div><Chip tone="ok" dot>Илгээсэн</Chip></div>)}
            </div>
          </div>
          <div className="panel pad" style={{ display: "grid", gap: 14 }}>
            <b>Өвчтөний зөвшөөрөл</b>
            <div className="flex" style={{ flexWrap: "nowrap" }}><div className="grow"><b style={{ fontWeight: 500 }}>Цагийн сануулга</b><div className="hint">Цагийн өмнөх өдөр нэг SMS</div></div><Switch on={p.sms} onChange={(v) => act.pref(pid, "sms", v)} disabled={!can.contact(pid)} label="Цагийн сануулга" /></div>
            <div className="flex" style={{ flexWrap: "nowrap" }}><div className="grow"><b style={{ fontWeight: 500 }}>Үзлэгийн урилга</b><div className="hint">{p.recallMonths} сар тутам нэг SMS</div></div><Switch on={p.recall} onChange={(v) => act.pref(pid, "recall", v)} disabled={!can.contact(pid)} label="Үзлэгийн урилга" /></div>
            <p className="hint">Өвчтөн ирэхдээ таблет дээр сонгосон. Утсаар хүсвэл эндээс өөрчилнө.</p>
            {can.desk && <button className="btn" disabled={!p.sms} onClick={() => act.sms(pid, "Цагийн сануулга")}>Сануулга илгээх</button>}
            {!p.sms && <p className="hint">Өвчтөн сануулга авахыг зөвшөөрөөгүй.</p>}
          </div>
        </div>
      )}
    </>
  );
}
