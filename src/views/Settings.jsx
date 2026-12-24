import React, { useState } from "react";
import { useApp } from "../context.js";
import { ROLES, SERVICES, STAFF } from "../data.js";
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

export function Settings() {
  const { s, role, can } = useApp();
  if (role === "head_dentist") return (
    <>
      <div className="head"><div><h1>Тохиргоо</h1><p>Үнийн жагсаалт.</p></div></div>
      <Prices />
    </>
  );
  return (
    <>
      <div className="head"><div><h1>Тохиргоо</h1><p>{role === "sysadmin" ? "Хэрэглэгч, салбар, аудит. Өвчтөний мэдээлэл энэ эрхэд харагдахгүй." : "Ажилтан, салбар, аудитын бүртгэл."}</p></div></div>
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
