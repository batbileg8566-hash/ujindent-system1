import React from "react";
import { COND, SURF } from "../data.js";

/* ═══════════ ШҮДНИЙ ЗУРАГЛАЛ ═══════════ */
export const UP = ["18", "17", "16", "15", "14", "13", "12", "11", "21", "22", "23", "24", "25", "26", "27", "28"];

export const LO = ["48", "47", "46", "45", "44", "43", "42", "41", "31", "32", "33", "34", "35", "36", "37", "38"];

export const surfMap = (t) => { const q = t[0], up = q === "1" || q === "2", mr = q === "1" || q === "4"; return { T: up ? "B" : "L", B: up ? "L" : "B", R: mr ? "M" : "D", L: mr ? "D" : "M", C: "O" }; };

export const POLY = { T: "0,0 30,0 21,9 9,9", R: "30,0 30,30 21,21 21,9", B: "30,30 0,30 9,21 21,21", L: "0,30 0,0 9,9 9,21", C: "9,9 21,9 21,21 9,21" };

export function ToothSvg({ tooth, recs, pick, onPick, pickColor }) {
  const map = surfMap(tooth);
  const mine = recs.filter((r) => r.tooth === tooth && r.cond !== "other");
  const missing = mine.some((r) => r.cond === "missing");
  const crown = mine.find((r) => r.cond === "crown");
  const fill = (pos) => {
    const code = map[pos];
    if (pick && pick.includes(code)) return [pickColor || "#89A7CE", 0.85];
    const r = [...mine].reverse().find((x) => !COND[x.cond].whole && x.surfaces.includes(code));
    return r ? [COND[r.cond].c, r.status === "draft" ? 0.5 : 0.9] : ["#fff", 1];
  };
  return (
    <svg viewBox="-1 -1 32 32" aria-hidden={!onPick}>
      {Object.keys(POLY).map((pos) => { const [c, o] = fill(pos); return (
        <polygon key={pos} className="surf" points={POLY[pos]} style={{ fill: c, fillOpacity: missing ? 0.25 : o }} onClick={onPick ? () => onPick(map[pos]) : undefined}>
          {onPick && <title>{SURF[map[pos]]}</title>}
        </polygon>); })}
      {crown && <rect x="0" y="0" width="30" height="30" fill="none" stroke={COND.crown.c} strokeWidth="2.6" rx="3" opacity={crown.status === "draft" ? 0.5 : 1} />}
      {missing && <path d="M3 3L27 27M27 3L3 27" stroke="#8E8D95" strokeWidth="2" />}
    </svg>
  );
}

export function Odonto({ recs, sel, onSel }) {
  const Row = ({ t, top }) => (
    <div className="orow">{t.map((n, i) => (
      <React.Fragment key={n}>{i === 8 && <span className="ogap" />}
        <button className={"tb" + (sel === n ? " sel" : "")} onClick={onSel ? () => onSel(sel === n ? null : n) : undefined} aria-label={"Шүд " + n} aria-pressed={sel === n} disabled={!onSel} style={!onSel ? { cursor: "default" } : undefined}>
          {top && n}<ToothSvg tooth={n} recs={recs} />{!top && n}
        </button>
      </React.Fragment>))}</div>
  );
  return (
    <div>
      <div className="odo"><Row t={UP} top /><Row t={LO} /></div>
      <div className="flex" style={{ justifyContent: "center", marginTop: 10, gap: 12 }}>{Object.entries(COND).filter(([k]) => k !== "other").map(([k, v]) => <span key={k} className="hint flex" style={{ gap: 5 }}><i style={{ width: 9, height: 9, borderRadius: 2, background: v.c, display: "inline-block" }} />{v.l}</span>)}</div>
    </div>
  );
}
