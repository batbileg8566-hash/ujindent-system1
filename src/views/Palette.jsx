import React, { useState } from "react";
import { useApp } from "../context.js";
import { ROLES, VIEWS } from "../data.js";
import { Icon } from "../ui.jsx";
import { phoneFmt } from "../utils.js";

/* ═══════════ КОМАНДЫН МӨР (Ctrl K) ═══════════ */
export function Palette() {
  const { s, role, can, setPal, setModal, go, openPatient } = useApp();
  const [q, setQ] = useState(""); const [i, setI] = useState(0);
  const k = q.trim().toLowerCase();
  const acts = [
    can.book && { g: "Үйлдэл", l: "Цаг нэмэх", ic: "plus", fn: () => { setPal(false); setModal({ type: "appt" }); } },
    can.desk && { g: "Үйлдэл", l: "Шинэ өвчтөн бүртгэх", ic: "user", fn: () => { setPal(false); setModal({ type: "patient", name: q }); } },
    ...ROLES[role].views.map((v) => ({ g: "Очих", l: VIEWS[v][0], ic: VIEWS[v][1], fn: () => go(v) })),
  ].filter(Boolean).filter((a) => !k || a.l.toLowerCase().includes(k));
  /* Рентгенч утсаар хайхгүй, утас харахгүй / The radiologist neither sees nor searches phone numbers */
  const hay = (p) => (role === "radiologist" ? p.name + " " + p.no : p.name + " " + p.phone + " " + p.no).toLowerCase();
  const pats = (k ? s.patients.filter((p) => hay(p).includes(k)) : s.patients.slice(0, 4))
    .map((p) => ({ g: "Өвчтөн", l: p.name, r: role === "radiologist" ? p.no : phoneFmt(p.phone), ic: "user", fn: () => openPatient(p.id) }));
  const items = [...pats, ...acts];
  const sel = Math.min(i, items.length - 1);
  const key = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setI(Math.min(sel + 1, items.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setI(Math.max(sel - 1, 0)); }
    if (e.key === "Enter" && items[sel]) items[sel].fn();
  };
  let last = "";
  return (
    <>
      <div className="scrim pal-s" onClick={() => setPal(false)} />
      <div className="pal" role="dialog" aria-modal="true" aria-label="Хайх, үйлдэл хийх">
        <input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setI(0); }} onKeyDown={key} placeholder="Нэр, утас, дугаар эсвэл үйлдэл" aria-label="Хайх" />
        <div className="res">
          {items.length === 0 && <div className="empty">"{q}" олдсонгүй.</div>}
          {items.map((it, n) => { const head = it.g !== last; last = it.g; return (
            <React.Fragment key={it.g + it.l + n}>
              {head && <div className="grp">{it.g}</div>}
              <button className={"opt" + (n === sel ? " on" : "")} onMouseEnter={() => setI(n)} onClick={it.fn}><Icon n={it.ic} /><span className="grow">{it.l}</span>{it.r && <span className="hint">{it.r}</span>}</button>
            </React.Fragment>); })}
        </div>
        <div className="foot"><span><kbd>↑</kbd> <kbd>↓</kbd> сонгох</span><span><kbd>Enter</kbd> нээх</span><span><kbd>Esc</kbd> хаах</span></div>
      </div>
    </>
  );
}
