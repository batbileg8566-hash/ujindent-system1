import React from "react";
import { useApp } from "../context.js";
import { DENTISTS, METHODS, SRC, TODAY, WD, dayISO } from "../data.js";
import { fmt, invTotal } from "../utils.js";

/* ═══════════ ТАЙЛАН ═══════════ */
export function Bars({ rows, money }) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return <div className="bars">{rows.map(([l, v]) => <div className="bar" key={l}><span>{l}</span><div><i style={{ width: Math.max(2, v / max * 100) + "%" }} /></div><b className="num" style={{ fontWeight: 500 }}>{money ? fmt(v) : v}</b></div>)}</div>;
}

export function Reports() {
  const { s, me, role, inBr } = useApp();
  const own = role === "dentist";
  const invs = s.invoices.filter((i) => inBr(i) && (!own || i.createdBy === me.id));
  const pays = s.payments.filter((y) => y.status === "confirmed" && invs.some((i) => i.id === y.invoiceId));
  const appts = s.appts.filter((a) => inBr(a) && (!own || a.dentistId === me.id));
  const sum = (arr, f) => arr.reduce((t, x) => t + f(x), 0);
  const billed = sum(invs, invTotal), got = sum(pays, (y) => y.amount);
  const tod = appts.filter((a) => a.date === TODAY), todLive = tod.filter((a) => !["cancelled", "no_show"].includes(a.status));
  const chairs = own ? 1 : DENTISTS.length;
  const util = Math.round(sum(todLive, (a) => a.dur) / (chairs * 540) * 100);
  const noshow = appts.length ? Math.round(appts.filter((a) => a.status === "no_show").length / appts.length * 100) : 0;
  const todayIn = sum(pays.filter((y) => y.at === TODAY), (y) => y.amount);
  const week = [[-6, 420000], [-5, 385000], [-4, 510000], [-3, 465000], [-2, 0], [-1, 590000]].map(([o, v]) => [WD[new Date(dayISO(o) + "T00:00:00").getDay()], own ? Math.round(v * 0.55) : v]);
  week.push(["Өнөөдөр", todayIn]);
  const wmax = Math.max(1, ...week.map((w) => w[1]));
  return (
    <>
      <div className="head"><div><h1>{own ? "Миний тайлан" : "Тайлан"}</h1><p>{own ? "Зөвхөн таны үзлэг, нэхэмжлэх." : "Сонгосон салбарын үзүүлэлт."} Өмнөх өдрүүдийн тоо жишээ.</p></div></div>
      <div className="kpis">
        <div className="kpi"><span>Өнөөдрийн орлого</span><b>{fmt(todayIn)}</b><small>{pays.filter((y) => y.at === TODAY).length} төлбөр</small></div>
        <div className="kpi"><span>Цуглуулалт</span><b>{billed ? Math.round(got / billed * 100) : 0}%</b><div className="meter"><i style={{ width: (billed ? got / billed * 100 : 0) + "%" }} /></div></div>
        <div className="kpi"><span>Сандлын ачаалал</span><b>{util}%</b><div className="meter"><i style={{ width: util + "%" }} /></div></div>
        <div className="kpi"><span>Ирээгүй цаг</span><b>{noshow}%</b><small>{appts.length} цагаас</small></div>
      </div>
      <div className="row" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 16 }}>
        <div className="panel pad"><b>Сүүлийн 7 хоногийн орлого</b><div className="spark">{week.map(([l, v], i) => <div key={i} className={i === 6 ? "now" : ""}><i style={{ height: Math.max(3, v / wmax * 84) }} title={fmt(v)} /><span>{l}</span></div>)}</div></div>
        <div className="panel pad"><b>Орлого, төлбөрийн хэлбэрээр</b><div style={{ marginTop: 12 }}><Bars money rows={Object.entries(METHODS).map(([k, v]) => [v, sum(pays.filter((y) => y.method === k), (y) => y.amount)])} /></div></div>
        {!own && <div className="panel pad"><b>Нэхэмжилсэн дүн, эмчээр</b><div style={{ marginTop: 12 }}><Bars money rows={DENTISTS.map((d) => [d.name, sum(invs.filter((i) => i.createdBy === d.id), invTotal)])} /></div></div>}
        <div className="panel pad"><b>Цаг, ирсэн сувгаар</b><div style={{ marginTop: 12 }}><Bars rows={Object.entries(SRC).map(([k, v]) => [v, appts.filter((a) => a.source === k).length])} /></div></div>
      </div>
    </>
  );
}
