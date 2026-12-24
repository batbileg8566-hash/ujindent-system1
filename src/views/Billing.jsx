import React, { useState, useMemo } from "react";
import { InvChip } from "../components/VisitCard.jsx";
import { useApp } from "../context.js";
import { METHODS, TODAY, nice, svc } from "../data.js";
import { Fld } from "../ui.jsx";
import { fmt, invTotal } from "../utils.js";

/* ═══════════ КАСС ═══════════ */
export function Billing() {
  const { s, inBr, patient, paidOf, invStatus, can, setModal, setDrawer } = useApp();
  const [flt, setFlt] = useState("open");
  const all = s.invoices.filter(inBr);
  const list = all.filter((i) => flt === "all" || invStatus(i) !== "paid");
  const todayIn = s.payments.filter((y) => y.at === TODAY && y.status === "confirmed" && all.some((i) => i.id === y.invoiceId));
  const due = all.reduce((t, i) => t + Math.max(0, invTotal(i) - paidOf(i.id)), 0);
  const order = { unpaid: 0, partial: 1, paid: 2 };
  return (
    <>
      <div className="head"><div><h1>Касс</h1><p>Эмч үзлэгээ баталгаажуулмагц нэхэмжлэх энд гарна.</p></div>
        <div className="seg"><button className={flt === "open" ? "on" : ""} onClick={() => setFlt("open")}>Төлөгдөөгүй</button><button className={flt === "all" ? "on" : ""} onClick={() => setFlt("all")}>Бүгд</button></div></div>
      <div className="kpis">
        <div className="kpi"><span>Өнөөдөр орсон</span><b>{fmt(todayIn.reduce((t, y) => t + y.amount, 0))}</b><small>{todayIn.length} төлбөр</small></div>
        <div className="kpi"><span>Авах үлдэгдэл</span><b>{fmt(due)}</b><small>{all.filter((i) => invStatus(i) !== "paid").length} нэхэмжлэх</small></div>
        {Object.entries(METHODS).map(([k, v]) => <div className="kpi" key={k}><span>{v}</span><b>{fmt(todayIn.filter((y) => y.method === k).reduce((t, y) => t + y.amount, 0))}</b><small>өнөөдөр</small></div>)}
      </div>
      <div className="panel" style={{ overflow: "hidden" }}>
        <table className="tbl">
          <thead><tr><th>Өвчтөн</th><th>Төлөв</th><th>Үйлчилгээ</th><th>Огноо</th><th className="num">Нийт</th><th className="num">Төлсөн</th><th /></tr></thead>
          <tbody>
            {[...list].sort((a, b) => order[invStatus(a)] - order[invStatus(b)]).map((i) => (
              <tr key={i.id}>
                <td><button className="link" onClick={() => setDrawer(i.patientId)}>{patient(i.patientId).name}</button></td>
                <td className="keep"><InvChip inv={i} /></td><td>{i.items.map((x) => svc(x.serviceId).name).join(", ")}</td><td>{nice(i.date)}</td>
                <td className="num">{fmt(invTotal(i))}</td><td className="num">{fmt(paidOf(i.id))}</td>
                <td className="keep num">{invStatus(i) !== "paid" && can.takePay && <button className="btn sm pri" onClick={() => setModal({ type: "pay", id: i.id })}>Төлбөр авах</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <div className="empty">{flt === "open" ? "Төлөгдөөгүй нэхэмжлэх алга." : "Нэхэмжлэх алга."}</div>}
      </div>
    </>
  );
}

export function QR() {
  const cells = useMemo(() => Array.from({ length: 441 }, (_, i) => { const x = i % 21, y = Math.floor(i / 21); const eye = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13); if (eye) { const ex = x > 13 ? x - 14 : x, ey = y > 13 ? y - 14 : y; return ex === 0 || ex === 6 || ey === 0 || ey === 6 || (ex > 1 && ex < 5 && ey > 1 && ey < 5); } return ((x * 7 + y * 13 + x * y) % 5) < 2; }), []);
  return <svg className="qr" viewBox="0 0 21 21" role="img" aria-label="QPay QR код (жишээ)">{cells.map((on, i) => on && <rect key={i} x={i % 21} y={Math.floor(i / 21)} width="1" height="1" fill="#2F3038" />)}</svg>;
}

export function PayModal({ inv }) {
  const { patient, paidOf, act, setModal } = useApp();
  const rest = invTotal(inv) - paidOf(inv.id);
  const [method, setMethod] = useState("qpay"); const [amt, setAmt] = useState(String(rest)); const [qr, setQr] = useState(false);
  const n = Number(amt) || 0, bad = n <= 0 || n > rest;
  return (
    <>
      <div className="scrim top" onClick={() => setModal(null)} />
      <div className="modal" role="dialog" aria-modal="true" aria-label="Төлбөр авах">
        <button className="x" onClick={() => setModal(null)} aria-label="Хаах">×</button>
        <h2>Төлбөр авах</h2>
        <div>
          <b>{patient(inv.patientId).name}</b>
          {inv.items.map((x, i) => <div key={i} className="flex" style={{ justifyContent: "space-between", padding: "4px 0", flexWrap: "nowrap" }}><span>{svc(x.serviceId).name}</span><span className="num">{fmt(x.price)}</span></div>)}
          <div className="flex" style={{ justifyContent: "space-between", borderTop: "1px solid var(--line)", paddingTop: 8, marginTop: 4 }}><b>Төлөх үлдэгдэл</b><b className="serif" style={{ fontSize: 22, fontWeight: 400 }}>{fmt(rest)}</b></div>
        </div>
        <div className="seg full">{Object.entries(METHODS).map(([k, v]) => <button key={k} className={method === k ? "on" : ""} onClick={() => { setMethod(k); setQr(false); }}>{v}</button>)}</div>
        {method === "qpay" ? (qr ? <>
          <QR /><p className="hint" style={{ textAlign: "center" }}>Өвчтөн банкны аппаараа уншуулна. Жишээ горимд шалгах товч дарахад төлөгдсөн гэж үзнэ.</p>
          <div className="acts"><button className="btn" onClick={() => setQr(false)}>Буцах</button><button className="btn pri" onClick={() => act.pay(inv, "qpay", rest)}>Төлөв шалгах</button></div>
        </> : <div className="acts"><button className="btn" onClick={() => setModal(null)}>Болих</button><button className="btn pri" onClick={() => setQr(true)}>{fmt(rest)}-ийн QR үүсгэх</button></div>)
          : <>
            <Fld label="Авсан дүн"><input value={amt} inputMode="numeric" onChange={(e) => setAmt(e.target.value.replace(/\D/g, ""))} /></Fld>
            {n > rest && <div className="err" role="alert">Үлдэгдлээс их дүн оруулж болохгүй.</div>}
            {n > 0 && n < rest && <p className="hint">Хэсэгчилсэн төлбөр. Үлдэх {fmt(rest - n)}. Энэ төлбөрт И-Баримт тусдаа гарна.</p>}
            <div className="acts"><button className="btn" onClick={() => setModal(null)}>Болих</button><button className="btn pri" disabled={bad} onClick={() => act.pay(inv, method, n)}>Төлбөр бүртгэх</button></div>
          </>}
      </div>
    </>
  );
}
