import React, { useState, useEffect } from "react";
import { Odonto, ToothSvg } from "../components/Odonto.jsx";
import { useApp } from "../context.js";
import { AST, COND, SERVICES, SURF, TODAY, nice, svc } from "../data.js";
import { Chip, Fld, Icon } from "../ui.jsx";
import { age, bname, fmt, initials, recTitle, uid, uname } from "../utils.js";

/* Ахлах эмчид ирсэн зөвлөгөөний хүсэлт / Consult requests waiting for the head dentist */
function Consults() {
  const { s, me, act, patient } = useApp();
  const [ans, setAns] = useState({});
  const open = s.consults.filter((c) => c.status === "open" && c.from !== me.id);
  /* Хүссэн үзлэгийн ноорог тэмдэглэл: ахлах эмч уншина, засахгүй / The visit's draft notes, read-only for the head dentist */
  const draftsOf = (c) => { const v = s.visits.find((x) => x.id === c.visitId); return s.records.filter((r) => r.status === "draft" && r.patientId === c.patientId && r.dentistId === c.from && r.apptId === v?.apptId); };
  const ids = open.map((c) => c.id).join();
  useEffect(() => { open.forEach((c) => act.readClinical(c.patientId)); }, [ids]);   // ноорог уншсаныг бүртгэнэ / log the read
  if (!open.length) return null;
  return (
    <div className="panel" style={{ marginBottom: 16 }}><h3>Зөвлөгөө хүссэн</h3>
      <div className="list">{open.map((c) => (
        <div key={c.id} className="item" style={{ alignItems: "flex-start" }}>
          <div className="grow"><b>{patient(c.patientId).name}</b><small>{uname(c.from)}, {c.at}: {c.note}</small>
            {draftsOf(c).map((r) => <div key={r.id} className="rec" style={{ marginTop: 6, borderLeftColor: COND[r.cond].c }}><b>{recTitle(r)}</b><div>{r.dx}{r.note ? ". " + r.note : ""}</div><small>Ноорог</small></div>)}
            {draftsOf(c).length === 0 && <div className="hint">Ноорог тэмдэглэл хараахан алга.</div>}
            <div className="flex" style={{ marginTop: 6, flexWrap: "nowrap" }}>
              <input aria-label={"Хариу: " + patient(c.patientId).name} value={ans[c.id] || ""} onChange={(e) => setAns({ ...ans, [c.id]: e.target.value })} placeholder="Зөвлөгөө" />
              <button className="btn sm" disabled={!(ans[c.id] || "").trim()} onClick={() => act.answerHead(c.id, ans[c.id].trim())}>Хариулах</button>
            </div></div>
        </div>
      ))}</div>
    </div>
  );
}

/* ═══════════ ҮЗЛЭГ (ЭМЧ) ═══════════ */
export function Visit() {
  const { s, me, role, act, patient, visit, setVisit, setDrawer, setModal, price } = useApp();
  const [ask, setAsk] = useState("");
  const blank = { tooth: null, surfaces: [], cond: "", dx: "", note: "", svcId: "", when: "today" };
  const [f, setF] = useState(blank);
  const [cart, setCart] = useState([{ key: "k0", serviceId: "s1", tooth: "" }]);
  const [pick, setPick] = useState("s2");
  useEffect(() => { setF(blank); setCart([{ key: "k0", serviceId: "s1", tooth: "" }]); }, [visit?.apptId]);
  const mine = s.appts.filter((a) => a.dentistId === me.id && a.date === TODAY && ["arrived", "confirmed"].includes(a.status)).sort((a, b) => (a.status === "arrived" ? 0 : 1) - (b.status === "arrived" ? 0 : 1) || a.time.localeCompare(b.time));
  if (!visit) return (
    <>
      <div className="head"><div><h1>Үзлэг</h1><p>Өвчтөнөө сонгож үзлэгээ эхлүүлнэ. Ирсэн өвчтөн дээд талд.</p></div></div>
      {role === "head_dentist" && <Consults />}
      <div className="panel"><div className="list">
        {mine.length === 0 && <div className="empty">Өнөөдөр үзэх өвчтөн үлдээгүй.</div>}
        {mine.map((a) => (
          <div className="item" key={a.id}>
            <b style={{ width: 48 }}>{a.time}</b><div className="av">{initials(patient(a.patientId).name)}</div>
            <div className="grow"><button className="link" onClick={() => setDrawer(a.patientId)}>{patient(a.patientId).name}</button><small>{a.type}, {a.dur} минут</small></div>
            <Chip tone={AST[a.status][1]} dot>{AST[a.status][0]}</Chip>
            <button className={"btn sm" + (a.status === "arrived" ? " pri" : "")} onClick={() => act.startVisit(a)}>Үзлэг эхлүүлэх</button>
          </div>
        ))}
      </div></div>
    </>
  );
  const p = patient(visit.patientId);
  const all = s.records.filter((r) => r.patientId === p.id && r.status !== "removed");
  const drafts = all.filter((r) => r.status === "draft" && r.dentistId === me.id);
  const hist = all.filter((r) => r.status === "signed");
  const plans = s.plans.filter((t) => t.patientId === p.id && t.status === "planned" && !cart.some((c) => c.planId === t.id));
  const total = cart.reduce((t, c) => t + price(c.serviceId), 0);
  const cd = COND[f.cond];
  const setCond = (k) => setF({ ...f, cond: k, dx: COND[k].dx, svcId: COND[k].svc, surfaces: COND[k].whole ? [] : f.surfaces });
  const togSurf = (c) => setF({ ...f, surfaces: f.surfaces.includes(c) ? f.surfaces.filter((x) => x !== c) : [...f.surfaces, c] });
  const ok = f.tooth && f.cond && f.dx.trim() && (cd.whole || f.surfaces.length);
  const add = () => {
    act.addRecord(visit, f);
    if (f.svcId) { if (f.when === "today") setCart([...cart, { key: uid("k"), serviceId: f.svcId, tooth: f.tooth }]); else act.addPlan(p.id, f.tooth, f.svcId); }
    setF(blank);
  };
  return (
    <>
      <div className="head">
        <div className="flex" style={{ gap: 12, flexWrap: "nowrap" }}>
          <div className="av lg">{initials(p.name)}</div>
          <div><h1><button className="link serif" style={{ fontWeight: 400 }} onClick={() => setDrawer(p.id)}>{p.name}</button></h1><p>{p.dob ? age(p.dob) + " настай, " : ""}{p.no}</p></div>
        </div>
        <div className="flex">
          <button className="btn" onClick={() => setModal({ type: "xray", patientId: p.id, tooth: f.tooth })}>Рентген захиалах</button>
          <button className="btn ghost" onClick={() => setVisit(null)}>Өвчтөний жагсаалт</button>
        </div>
      </div>
      {p.allergy ? <div className="alert" style={{ marginBottom: 16 }}><Icon n="warn" />Харшил: {p.allergy}</div> : null}
      <div className="cols">
        <div style={{ display: "grid", gap: 16 }}>
          <div className="panel pad"><Odonto recs={all} sel={f.tooth} onSel={(n) => setF({ ...blank, tooth: n })} /></div>
          <div className="panel pad" style={{ display: "grid", gap: 14 }}>
            {!f.tooth ? <div className="empty" style={{ padding: 10 }}>Тэмдэглэл нэмэхийн тулд дээрээс шүд сонгоно уу.</div> : <>
              <div className="bigt">
                <ToothSvg tooth={f.tooth} recs={all} pick={f.surfaces} onPick={cd && cd.whole ? undefined : togSurf} pickColor={cd?.c} />
                <div style={{ display: "grid", gap: 10 }}>
                  <b>Шүд {f.tooth}</b>
                  <div className="conds" role="group" aria-label="Төлөв">{Object.entries(COND).map(([k, v]) => <button key={k} className={"cond" + (f.cond === k ? " on" : "")} onClick={() => setCond(k)} aria-pressed={f.cond === k}><i style={{ background: v.c }} />{v.l}</button>)}</div>
                  <span className="hint">{!f.cond ? "Төлөв сонгоно." : cd.whole ? "Шүдэнд бүхэлд нь хамаарна." : f.surfaces.length ? "Гадаргуу: " + f.surfaces.map((x) => SURF[x]).join(", ") : "Зураг дээр гадаргууг дарж тэмдэглэнэ."}</span>
                </div>
              </div>
              <div className="row">
                <Fld label="Онош"><input value={f.dx} onChange={(e) => setF({ ...f, dx: e.target.value })} placeholder="ICD-10 код, онош" /></Fld>
                <Fld label="Тэмдэглэл"><input value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} placeholder="Хийсэн эмчилгээ, зөвлөмж" /></Fld>
              </div>
              <div className="row" style={{ alignItems: "end" }}>
                <Fld label="Үйлчилгээ"><select value={f.svcId} onChange={(e) => setF({ ...f, svcId: e.target.value })}><option value="">Үйлчилгээгүй, зөвхөн тэмдэглэл</option>{SERVICES.map((x) => <option key={x.id} value={x.id}>{x.name}, {fmt(x.price)}</option>)}</select></Fld>
                {f.svcId && <div className="seg full"><button className={f.when === "today" ? "on" : ""} onClick={() => setF({ ...f, when: "today" })}>Өнөөдөр хийсэн</button><button className={f.when === "later" ? "on" : ""} onClick={() => setF({ ...f, when: "later" })}>Дараа хийх</button></div>}
              </div>
              <div className="flex"><button className="btn pri" disabled={!ok} onClick={add}>Тэмдэглэл нэмэх</button><button className="btn ghost" onClick={() => setF(blank)}>Болих</button></div>
            </>}
          </div>
          <div className="panel pad">
            <b>Өмнөх тэмдэглэл</b>
            <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
              {hist.length === 0 && <p className="hint">Анхны үзлэг.</p>}
              {[...hist].reverse().map((r) => <div className="rec" key={r.id} style={{ borderLeftColor: COND[r.cond].c }}><b>{recTitle(r)}</b><div>{r.dx}{r.note ? ". " + r.note : ""}</div><small>{nice(r.date)}, {uname(r.dentistId)}, {bname(r.branchId)}</small></div>)}
            </div>
          </div>
        </div>
        <div className="panel pad" style={{ display: "grid", gap: 12, position: "sticky", top: 0 }}>
          <b>Энэ үзлэгийн тэмдэглэл</b>
          {drafts.length === 0 ? <p className="hint">Хараахан нэмээгүй.</p> : drafts.map((r) => (
            <div className="rec" key={r.id} style={{ display: "flex", gap: 8, borderLeftColor: COND[r.cond].c }}>
              <div className="grow"><b>{recTitle(r)}</b><div>{r.dx}</div></div>
              <button className="btn sm ghost warn" onClick={() => act.delRecord(r.id)}>Хасах</button>
            </div>
          ))}
          <b style={{ marginTop: 4 }}>Өнөөдөр хийсэн</b>
          {cart.map((c) => (
            <div key={c.key} className="flex" style={{ flexWrap: "nowrap" }}>
              <span className="grow">{svc(c.serviceId).name}{c.tooth ? <span className="hint"> шүд {c.tooth}</span> : null}</span><span className="num">{fmt(price(c.serviceId))}</span>
              <button className="btn sm ghost warn" onClick={() => setCart(cart.filter((x) => x.key !== c.key))} aria-label="Үйлчилгээ хасах">×</button>
            </div>
          ))}
          <div className="flex" style={{ flexWrap: "nowrap" }}>
            <select className="btn grow" value={pick} onChange={(e) => setPick(e.target.value)} aria-label="Үйлчилгээ нэмэх" style={{ minWidth: 0 }}>{SERVICES.map((x) => <option key={x.id} value={x.id}>{x.name}, {fmt(x.price)}</option>)}</select>
            <button className="btn" onClick={() => setCart([...cart, { key: uid("k"), serviceId: pick, tooth: "" }])}>Нэмэх</button>
          </div>
          {plans.length > 0 && <>
            <b style={{ marginTop: 4 }}>Төлөвлөсөн эмчилгээ</b>
            {plans.map((t) => (
              <div key={t.id} className="flex" style={{ flexWrap: "nowrap" }}>
                <span className="grow">{svc(t.serviceId).name}<span className="hint"> шүд {t.tooth}, {fmt(price(t.serviceId))}</span></span>
                <button className="btn sm" onClick={() => setCart([...cart, { key: uid("k"), serviceId: t.serviceId, tooth: t.tooth, planId: t.id }])}>Өнөөдөр хийлээ</button>
              </div>
            ))}
          </>}
          <div className="flex" style={{ justifyContent: "space-between", borderTop: "1px solid var(--line)", paddingTop: 10 }}><b>Нийт</b><b className="serif" style={{ fontSize: 21, fontWeight: 400 }}>{fmt(total)}</b></div>
          {role !== "head_dentist" && (() => {
            const mineC = s.consults.filter((c) => c.visitId === visit.visitId);
            return (
              <div style={{ borderTop: "1px solid var(--line)", paddingTop: 10, display: "grid", gap: 6 }}>
                <b style={{ fontWeight: 500 }}>Ахлах эмчээс зөвлөгөө авах (заавал биш)</b>
                {mineC.map((c) => <div key={c.id} className="hint">{c.note}: {c.status === "open" ? "хариу хүлээж байна" : `${uname(c.by)}: ${c.answer}`}</div>)}
                <div className="flex" style={{ flexWrap: "nowrap" }}>
                  <input aria-label="Ахлах эмчид асуух" value={ask} onChange={(e) => setAsk(e.target.value)} placeholder="Юуг хянуулах вэ" />
                  <button className="btn sm" disabled={!ask.trim()} onClick={() => { act.askHead(visit, ask.trim()); setAsk(""); }}>Илгээх</button>
                </div>
              </div>
            );
          })()}
          <button className="btn pri" disabled={!cart.length} onClick={() => act.signVisit(visit, cart)}>Баталгаажуулж, кассад илгээх</button>
          <p className="hint">{!cart.length ? "Дор хаяж нэг үйлчилгээ нэмнэ." : "Баталгаажсаны дараа тэмдэглэлийг засахгүй. Засвар шинэ мөрөөр орно."}</p>
        </div>
      </div>
    </>
  );
}
