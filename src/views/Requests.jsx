import React from "react";
import { useApp } from "../context.js";
import { WEB_SVC, dayLabel } from "../data.js";
import { Chip } from "../ui.jsx";
import { initials, phoneFmt } from "../utils.js";

/* ═══════════ ВЭБ ХҮСЭЛТ ═══════════ */
export function Requests() {
  const { s, inBr, act, setModal, setDrawer, role } = useApp();
  const list = s.requests.filter(inBr);
  const open = list.filter((r) => ["new", "contacted"].includes(r.status));
  const ST = { new: ["Шинэ", "gold"], contacted: ["Залгасан", "peri"], converted: ["Цаг болсон", "ok"], rejected: ["Татгалзсан", ""] };
  return (
    <>
      <div className="head"><div><h1>Вэб хүсэлт</h1><p>Вэбсайтаас ирсэн хүсэлт. Утсаар ярьж цаг болгосны дараа хуваарьт орно.</p></div></div>
      <div className="panel">
        {list.length === 0 && <div className="empty">Шинэ хүсэлт алга.</div>}
        <div className="list">
          {[...open, ...list.filter((r) => !open.includes(r))].map((r) => {
            const match = s.patients.filter((p) => p.phone === r.phone);
            return (
              <div className="item" key={r.id} style={{ flexWrap: "wrap" }}>
                <div className="av">{initials(r.name)}</div>
                <div className="grow" style={{ minWidth: 200 }}>
                  <b>{r.name}</b> <span className="hint">{phoneFmt(r.phone)}</span>
                  <small>{WEB_SVC[r.service]}. Хүссэн цаг: {dayLabel(r.date)} {r.time}. Ирсэн: {r.at}</small>
                  {match.length > 0 && r.status !== "converted" && <small>Энэ дугаартай бүртгэл бий: {match.map((p) => <button key={p.id} className="link" style={{ fontSize: 12.5, marginRight: 6 }} onClick={() => setDrawer(p.id)}>{p.name}</button>)}</small>}
                </div>
                <Chip tone={ST[r.status][1]} dot>{ST[r.status][0]}</Chip>
                {open.includes(r) && role === "receptionist" && (
                  <div className="flex" style={{ gap: 6 }}>
                    {r.status === "new" && <button className="btn sm" onClick={() => act.reqStatus(r.id, "contacted")}>Залгасан</button>}
                    <button className="btn sm pri" onClick={() => setModal({ type: "appt", req: r })}>Цаг болгох</button>
                    <button className="btn sm ghost warn" onClick={() => act.reqStatus(r.id, "rejected")}>Татгалзах</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
