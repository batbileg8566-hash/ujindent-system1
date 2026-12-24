import React from "react";
import { useApp } from "../context.js";
import { ROLES, STAFF } from "../data.js";
import { Chip } from "../ui.jsx";
import { bname, initials, uname } from "../utils.js";

/* ═══════════ ТОХИРГОО ═══════════ */
export function Settings() {
  const { s, role } = useApp();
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
    </>
  );
}
