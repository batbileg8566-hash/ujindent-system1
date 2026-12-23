import React, { useState, useMemo, useEffect, useRef, createContext, useContext } from "react";
import { createRoot } from "react-dom/client";
import { CSS } from "./styles.js";

/* ═══════════ ЖИШЭЭ ӨГӨГДӨЛ (бодит системд Supabase-ээс ирнэ) ═══════════ */
/* Анхааруулга: доорх нэр, утасны дугаар бүгд зохиомол. Бодит өвчтөн, ажилтны мэдээлэл биш. */
const iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const dayISO = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return iso(d); };
const TODAY = dayISO(0);
const WD = ["Ня", "Да", "Мя", "Лх", "Пү", "Ба", "Бя"];
const dayLabel = (s) => { const d = new Date(s + "T00:00:00"); return s === TODAY ? "Өнөөдөр" : s === dayISO(1) ? "Маргааш" : `${d.getMonth() + 1}/${d.getDate()} ${WD[d.getDay()]}`; };
const nice = (s) => (s === TODAY ? "Өнөөдөр" : s);

const BRANCHES = [{ id: "b1", name: "Хан-Уул" }, { id: "b2", name: "Салбар 2 (жишээ)" }];
const STAFF = [
  { id: "u3", name: "Р. Ресепшн", role: "receptionist", title: "Ресепшн", branches: ["b1"] },
  { id: "u1", name: "А. Эмч", role: "dentist", title: "Ерөнхий шүдний эмч", branches: ["b1", "b2"] },
  { id: "u2", name: "Б. Эмч", role: "dentist", title: "Хүүхдийн шүдний эмч", branches: ["b1"] },
  { id: "u4", name: "Р. Рентгенч", role: "radiologist", title: "Рентгенч", branches: ["b1"] },
  { id: "u5", name: "У. Удирдлага", role: "manager", title: "Удирдлага", branches: ["b1", "b2"] },
  { id: "u6", name: "Системийн админ", role: "sysadmin", title: "Системийн админ", branches: [] },
];
const DENTISTS = STAFF.filter((u) => u.role === "dentist");
const ROLES = {
  receptionist: { label: "Ресепшн", views: ["today", "requests", "patients", "billing", "recall"] },
  dentist: { label: "Эмч", views: ["today", "visit", "patients", "xray", "reports"] },
  radiologist: { label: "Рентгенч", views: ["xray", "patients"] },
  manager: { label: "Удирдлага", views: ["reports", "today", "requests", "patients", "billing", "recall", "settings"] },
  sysadmin: { label: "Системийн админ", views: ["settings"] },
};
const VIEWS = {
  today: ["Хуваарь", "cal", 0], requests: ["Вэб хүсэлт", "inbox", 0], visit: ["Үзлэг", "tooth", 0], patients: ["Өвчтөн", "users", 0],
  xray: ["Рентген", "scan", 0], billing: ["Касс", "cash", 1], recall: ["Дахин дуудлага", "bell", 1], reports: ["Тайлан", "chart", 1], settings: ["Тохиргоо", "gear", 1],
};
const SERVICES = [
  ["s1", "10-01", "Үзлэг, оношилгоо, зөвлөгөө", 10000], ["s2", "10-03", "Өнгөр, чулуу цэвэрлэх + фтор", 85000],
  ["s3", "10-07", "Ломбо, өнгөц цоорол", 50000], ["s4", "10-08", "Ломбо, дунд цоорол", 60000], ["s5", "10-09", "Ломбо, гүн цоорол", 70000],
  ["s6", "20-01", "Сувгийн эмчилгээ (1–2 суваг)", 220000], ["s7", "20-02", "Сувгийн эмчилгээ (3–4 суваг)", 250000],
  ["s8", "10-05", "Мэдээ алдуулалт", 10000], ["s9", "40-01", "Шүд авах", 50000], ["s10", "30-01", "Хүүхэд: үзлэг, зөвлөгөө", 10000],
  ["s11", "30-06", "Хүүхэд: цоорлын эмчилгээ", 45000], ["s12", "10-11", "Шүд цайруулах (Sato)", 250000],
  ["s13", "60-31", "Циркон бүрээс", 850000], ["s14", "60-32", "Металл шаазан бүрээс", 650000],
].map(([id, code, name, price]) => ({ id, code, name, price }));
const svc = (id) => SERVICES.find((s) => s.id === id);
const WEB_SVC = { prevent: "Урьдчилан сэргийлэх", filling: "Ломбо", canal: "Сувгийн эмчилгээ", kids: "Хүүхдийн эмчилгээ", extract: "Шүд авалт", ortho: "Гажиг засал", crown: "Бүрээс", cosmetic: "Гоо сайхан" };
const METHODS = { qpay: "QPay", cash: "Бэлэн мөнгө", pos: "Карт (POS)" };
const SRC = { website: "Вэбсайт", walk_in: "Шууд ирсэн", phone: "Утас" };
const AST = { confirmed: ["Баталгаажсан", "peri"], arrived: ["Ирсэн", "gold"], completed: ["Үзлэг дууссан", "ok"], cancelled: ["Цуцалсан", ""], no_show: ["Ирээгүй", "pink"] };
/* Шүдний төлөв: өнгө, анхдагч онош, санал болгох үйлчилгээ */
const COND = {
  caries: { l: "Цоорол", c: "#C4705C", dx: "K02.1 Дентины цоорол", svc: "s4" },
  filling: { l: "Ломбо", c: "#4F78AB", dx: "Ломбо тавьсан", svc: "s4" },
  rct: { l: "Сувгийн эмчилгээ", c: "#C9A24B", dx: "K04.0 Пульпит", svc: "s6" },
  crown: { l: "Бүрээс", c: "#8C7BB8", dx: "Бүрээс шаардлагатай", svc: "s13", whole: true },
  missing: { l: "Авагдсан", c: "#A6A5AD", dx: "K08.1 Шүд алдалт", svc: "s9", whole: true },
  other: { l: "Бусад", c: "#70707A", dx: "", svc: "", whole: true },
};
const SURF = { O: "зажлах", B: "хацар тал", L: "хэл тал", M: "урд", D: "хойд" };

const INIT = {
  patients: [
    { id: "p1", no: "UJ-0001", name: "Ж. Өвчтөн-1", dob: "1989-04-12", phone: "99000001", allergy: "Пенициллин", last: "2026-07-01", sms: true, recall: true },
    { id: "p2", no: "UJ-0002", name: "Ж. Өвчтөн-2", dob: "1996-11-03", phone: "99000002", allergy: "", last: "2026-06-25", sms: true, recall: false },
    { id: "p3", no: "UJ-0003", name: "Ж. Өвчтөн-3", dob: "2015-06-21", phone: "99000003", allergy: "", last: "2026-05-14", sms: true, recall: true },
    { id: "p4", no: "UJ-0004", name: "Ж. Өвчтөн-4", dob: "1978-01-30", phone: "99000004", allergy: "Латекс", last: "2026-06-02", sms: false, recall: false },
    { id: "p5", no: "UJ-0005", name: "Ж. Өвчтөн-5", dob: "1985-09-17", phone: "99000005", allergy: "", last: "2025-10-05", sms: true, recall: true },
    { id: "p6", no: "UJ-0006", name: "Ж. Өвчтөн-6", dob: "1992-02-08", phone: "99000006", allergy: "", last: "2025-12-28", sms: true, recall: true },
    { id: "p7", no: "UJ-0007", name: "Ж. Өвчтөн-7", dob: "2016-03-11", phone: "99000007", allergy: "", last: "2025-11-20", sms: true, recall: true },
  ],
  appts: [
    { id: "a1", patientId: "p1", dentistId: "u1", branchId: "b1", date: TODAY, time: "09:00", dur: 60, status: "completed", source: "website", type: "Сувгийн эмчилгээ" },
    { id: "a2", patientId: "p2", dentistId: "u1", branchId: "b1", date: TODAY, time: "10:30", dur: 60, status: "arrived", source: "walk_in", type: "Ломбо", arrivedAt: Date.now() - 14 * 60000, tablet: true },
    { id: "a3", patientId: "p3", dentistId: "u2", branchId: "b1", date: TODAY, time: "09:30", dur: 30, status: "arrived", source: "website", type: "Хүүхдийн үзлэг", arrivedAt: Date.now() - 6 * 60000 },
    { id: "a4", patientId: "p4", dentistId: "u2", branchId: "b1", date: TODAY, time: "11:00", dur: 45, status: "confirmed", source: "phone", type: "Цэвэрлэгээ" },
    { id: "a5", patientId: "p6", dentistId: "u1", branchId: "b1", date: TODAY, time: "14:00", dur: 30, status: "confirmed", source: "phone", type: "Үзлэг" },
    { id: "a6", patientId: "p5", dentistId: "u1", branchId: "b2", date: dayISO(1), time: "10:00", dur: 60, status: "confirmed", source: "phone", type: "Үзлэг" },
  ],
  requests: [
    { id: "q1", branchId: "b1", name: "Ж. Хүсэлт-1", phone: "99000101", service: "kids", date: dayISO(1), time: "10:30", status: "new", at: "08:42" },
    { id: "q2", branchId: "b1", name: "Өвчтөн-5", phone: "99000005", service: "prevent", date: dayISO(2), time: "15:00", status: "new", at: "09:15" },
  ],
  records: [
    { id: "r1", patientId: "p1", apptId: null, dentistId: "u1", branchId: "b1", tooth: "16", surfaces: ["O"], cond: "filling", dx: "Ломбо тавьсан", note: "Композит ломбо", status: "signed", date: "2026-06-18" },
    { id: "r2", patientId: "p1", apptId: "a1", dentistId: "u1", branchId: "b1", tooth: "26", surfaces: ["O", "M"], cond: "rct", dx: "K04.0 Пульпит", note: "Сувгийн эмчилгээ, 2 удаагийн ирэлт", status: "signed", date: TODAY },
    { id: "r4", patientId: "p1", apptId: null, dentistId: "u1", branchId: "b1", tooth: "38", surfaces: [], cond: "missing", dx: "K08.1 Шүд алдалт", note: "Агт араа авсан", status: "signed", date: "2025-03-02" },
    { id: "r3", patientId: "p2", apptId: null, dentistId: "u1", branchId: "b2", tooth: "31", surfaces: [], cond: "other", dx: "K05.1 Архаг гингивит", note: "Чулуу авах, эрүүл ахуйн зөвлөгөө", status: "signed", date: "2026-06-25" },
  ],
  plans: [{ id: "t1", patientId: "p1", tooth: "26", serviceId: "s13", status: "planned", by: "u1", date: TODAY }],
  xrays: [
    { id: "x1", patientId: "p1", branchId: "b1", tooth: "26", modality: "IO", status: "captured", orderedBy: "u1", date: TODAY },
    { id: "x2", patientId: "p2", branchId: "b1", tooth: "", modality: "PX", status: "ordered", orderedBy: "u1", date: TODAY },
  ],
  invoices: [
    { id: "i1", patientId: "p1", apptId: "a1", branchId: "b1", createdBy: "u1", date: TODAY, items: ["s1", "s6"], ebarimt: "none" },
    { id: "i0", patientId: "p4", apptId: null, branchId: "b1", createdBy: "u2", date: "2026-06-02", items: ["s2"], ebarimt: "issued" },
  ],
  payments: [{ id: "y0", invoiceId: "i0", method: "qpay", amount: 85000, status: "confirmed", at: "2026-06-02", by: "u3" }],
  sms: [{ patientId: "p1", kind: "Цагийн сануулга", date: dayISO(-1) }],
  audit: [],
};

/* ═══════════ ТУСЛАХ ═══════════ */
const fmt = (n) => n.toLocaleString("en-US") + "₮";
const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const fromMin = (m) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
const age = (dob) => Math.floor((Date.now() - new Date(dob)) / 31557600000);
const phoneFmt = (p) => p.slice(0, 4) + "-" + p.slice(4);
const uname = (id) => STAFF.find((u) => u.id === id)?.name || "";
const bname = (id) => BRANCHES.find((b) => b.id === id)?.name || "";
const initials = (n) => n.replace(/\./g, "").split(" ").map((w) => w[0]).slice(0, 2).join("");
const uid = (p) => p + Math.random().toString(36).slice(2, 8);
const ROW = 46, SLOTS = Array.from({ length: 18 }, (_, i) => fromMin(540 + i * 30));
const invTotal = (inv) => inv.items.reduce((t, id) => t + svc(id).price, 0);
const recTitle = (r) => `Шүд ${r.tooth}: ${COND[r.cond].l}${r.surfaces.length ? " (" + r.surfaces.map((x) => SURF[x]).join(", ") + ")" : ""}`;

const P = {
  cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4", inbox: "M4 5h16v14H4zM4 14h5l1.500 2.500h3L15 14h5",
  tooth: "M8 3C5 3 4 5.500 4 8c0 3 1.500 5 2 8 .300 2 .600 5 2 5s1.300-5 4-5 2.600 5 4 5 1.700-3 2-5c.500-3 2-5 2-8 0-2.500-1-5-4-5-2 0-2.500 1-4 1S10 3 8 3z",
  users: "M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-7 7-7s7 3 7 7M17 4a4 4 0 010 7M19 14c2 1 3 3.500 3 7", scan: "M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 12h8M12 8v8",
  cash: "M3 7h18v11H3zM3 11h18M7 15h3", bell: "M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4", chart: "M4 20V10M10 20V4M16 20v-7M21 20H3",
  gear: "M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v3M12 19v3M4.200 4.200l2.100 2.100M17.700 17.700l2.100 2.100M2 12h3M19 12h3M4.200 19.800l2.100-2.100M17.700 6.300l2.100-2.100",
  search: "M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4", plus: "M12 5v14M5 12h14", lock: "M6 11h12v9H6zM9 11V8a3 3 0 016 0v3",
  warn: "M12 4l9 16H3zM12 10v4M12 17v.500", user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 3.500-7 8-7s8 3 8 7", arrow: "M5 12h14M13 6l6 6-6 6",
};
const Icon = ({ n }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n].replace(/(\d)\.(\d)00/g, "$1.$2")} /></svg>;
const Chip = ({ tone = "", children, dot }) => <span className={"chip " + tone}>{dot && <i />}{children}</span>;
const Lock = ({ children }) => <div className="lock"><Icon n="lock" /><span>{children}</span></div>;
const Fld = ({ label, children }) => <label className="fld">{label}{children}</label>;
const Switch = ({ on, onChange, label }) => <button className="sw" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} />;

const Ctx = createContext(null);
const useApp = () => useContext(Ctx);

/* ═══════════ ҮНДСЭН АПП ═══════════ */
function App() {
  const [s, setS] = useState(INIT);
  const [meId, setMeId] = useState("u3");
  const me = STAFF.find((u) => u.id === meId);
  const role = me.role;
  const [view, setView] = useState("today");
  const [pid, setPid] = useState(null);
  const [branch, setBranch] = useState("b1");
  const [day, setDay] = useState(TODAY);
  const [drawer, setDrawer] = useState(null);
  const [modal, setModal] = useState(null);
  const [visit, setVisit] = useState(null);
  const [toast, setToast] = useState(null);
  const [pal, setPal] = useState(false);
  const [, setTick] = useState(0);

  const views = ROLES[role].views;
  const cur = view === "patient" && pid && role !== "sysadmin" ? "patient" : views.includes(view) ? view : views[0];
  const myBranches = role === "manager" ? BRANCHES.map((b) => b.id) : me.branches;
  const br = myBranches.includes(branch) || (branch === "all" && myBranches.length > 1) ? branch : myBranches[0] || "b1";
  const inBr = (x) => (br === "all" ? myBranches.includes(x.branchId) : x.branchId === br);
  const wb = br === "all" ? myBranches[0] || "b1" : br;

  useEffect(() => { setDrawer(null); setModal(null); setVisit(null); setToast(null); setPal(false); setView(ROLES[STAFF.find((u) => u.id === meId).role].views[0]); }, [meId]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 6000); return () => clearTimeout(t); }, [toast]);
  useEffect(() => { const t = setInterval(() => setTick((x) => x + 1), 30000); return () => clearInterval(t); }, []);
  useEffect(() => {
    const h = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); if (role !== "sysadmin") setPal((v) => !v); }
      if (e.key === "Escape") { setPal(false); setModal(null); setDrawer(null); }
    };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, [role]);

  const patient = (id) => s.patients.find((p) => p.id === id);
  const paidOf = (invId) => s.payments.filter((y) => y.invoiceId === invId && y.status === "confirmed").reduce((t, y) => t + y.amount, 0);
  const invStatus = (inv) => { const p = paidOf(inv.id), t = invTotal(inv); return p >= t ? "paid" : p > 0 ? "partial" : "unpaid"; };
  const treats = (id) => role === "dentist" && s.appts.some((a) => a.patientId === id && a.dentistId === me.id && a.status !== "cancelled");
  const can = {
    clinical: treats, xray: (id) => role === "radiologist" || treats(id),
    billing: role === "receptionist" || role === "manager", takePay: role === "receptionist",
    book: role === "receptionist" || role === "dentist", desk: role === "receptionist",
  };
  const log = (action, table) => ({ id: uid("l"), at: new Date().toTimeString().slice(0, 5), by: me.id, action, table });
  const say = (msg, action) => setToast({ msg, action });
  const go = (v) => { setDrawer(null); setModal(null); setPal(false); setView(v); };
  const openPatient = (id) => { setPid(id); go("patient"); };
  const clashOf = (dentistId, date, time, dur, skip) => {
    const st = toMin(time), en = st + Number(dur);
    return s.appts.find((a) => a.id !== skip && a.dentistId === dentistId && a.date === date && !["cancelled", "no_show"].includes(a.status) && toMin(a.time) < en && st < toMin(a.time) + a.dur);
  };
  const clashMsg = (c) => `${uname(c.dentistId)} эмч ${c.time}–${fromMin(toMin(c.time) + c.dur)} цагт ${bname(c.branchId)} салбарт өөр өвчтөнтэй.`;

  const act = {
    addAppt(f, req) {
      const c = clashOf(f.dentistId, f.date, f.time, f.dur);
      if (c) return clashMsg(c) + " Өөр цаг эсвэл эмч сонгоно уу.";
      let id = f.patientId, np = null;
      if (id === "new") { np = { id: uid("p"), no: "UJ-" + String(s.patients.length + 1).padStart(4, "0"), name: req.name, dob: "", phone: req.phone, allergy: "", last: "", sms: true, recall: false }; id = np.id; }
      const ap = { id: uid("a"), patientId: id, dentistId: f.dentistId, branchId: f.branchId, date: f.date, time: f.time, dur: Number(f.dur), status: "confirmed", source: req ? "website" : "phone", type: f.type || (req ? WEB_SVC[req.service] : "Үзлэг") };
      setS((p) => ({ ...p, patients: np ? [...p.patients, np] : p.patients, appts: [...p.appts, ap],
        requests: req ? p.requests.map((r) => (r.id === req.id ? { ...r, status: "converted" } : r)) : p.requests, audit: [log("Цаг үүсгэсэн", "appointments"), ...p.audit] }));
      setModal(null); setDay(f.date);
      say(`${dayLabel(f.date)} ${f.time} цаг баталгаажлаа.`, { label: "Хуваарьт харах", fn: () => go("today") });
      return null;
    },
    moveAppt(id, dentistId, time) {
      const a = s.appts.find((x) => x.id === id); if (!a || (a.dentistId === dentistId && a.time === time)) return;
      const c = clashOf(dentistId, a.date, time, a.dur, id);
      if (c) { say(clashMsg(c) + " Цаг зөөгдсөнгүй."); return; }
      const prev = { dentistId: a.dentistId, time: a.time };
      const put = (v) => setS((p) => ({ ...p, appts: p.appts.map((x) => (x.id === id ? { ...x, ...v } : x)), audit: [log("Цаг зөөсөн", "appointments"), ...p.audit] }));
      put({ dentistId, time });
      say(`${patient(a.patientId).name}: ${time}, ${uname(dentistId)} руу зөөлөө.`, { label: "Буцаах", fn: () => put(prev) });
    },
    apptStatus(id, status) {
      const prev = s.appts.find((a) => a.id === id).status;
      const put = (st) => setS((p) => ({ ...p, appts: p.appts.map((a) => (a.id === id ? { ...a, status: st, arrivedAt: st === "arrived" ? Date.now() : a.arrivedAt } : a)), audit: [log(AST[st][0], "appointments"), ...p.audit] }));
      put(status);
      say(status === "arrived" ? "Ирснийг тэмдэглэлээ. Эмчийн дараалалд орлоо." : `Цагийн төлөв: ${AST[status][0]}.`, { label: "Буцаах", fn: () => put(prev) });
    },
    reqStatus(id, status) { setS((p) => ({ ...p, requests: p.requests.map((r) => (r.id === id ? { ...r, status } : r)), audit: [log("Вэб хүсэлт: " + status, "booking_requests"), ...p.audit] })); },
    addPatient(f) {
      const np = { id: uid("p"), no: "UJ-" + String(s.patients.length + 1).padStart(4, "0"), name: f.name.trim(), dob: f.dob, phone: f.phone, allergy: "", last: "", sms: true, recall: false };
      setS((p) => ({ ...p, patients: [...p.patients, np], audit: [log("Өвчтөн бүртгэсэн", "patients"), ...p.audit] }));
      setModal(null); openPatient(np.id); say("Өвчтөн бүртгэгдлээ.");
    },
    pref(id, key, val) { setS((p) => ({ ...p, patients: p.patients.map((x) => (x.id === id ? { ...x, [key]: val } : x)), audit: [log("Мэдэгдлийн тохиргоо", "patients"), ...p.audit] })); },
    startVisit(ap) { setVisit({ patientId: ap.patientId, apptId: ap.id }); go("visit"); },
    addRecord(v, f) {
      setS((p) => ({ ...p, records: [...p.records, { id: uid("r"), patientId: v.patientId, apptId: v.apptId, dentistId: me.id, branchId: wb, tooth: f.tooth, surfaces: f.surfaces, cond: f.cond, dx: f.dx, note: f.note, status: "draft", date: TODAY }],
        audit: [log("Тэмдэглэл нэмсэн (ноорог)", "medical_records"), ...p.audit] }));
    },
    delRecord(id) { setS((p) => ({ ...p, records: p.records.filter((r) => r.id !== id) })); },
    addPlan(patientId, tooth, serviceId) { setS((p) => ({ ...p, plans: [...p.plans, { id: uid("t"), patientId, tooth, serviceId, status: "planned", by: me.id, date: TODAY }], audit: [log("Төлөвлөгөөнд нэмсэн", "treatment_plan"), ...p.audit] })); },
    delPlan(id) { setS((p) => ({ ...p, plans: p.plans.filter((t) => t.id !== id) })); },
    signVisit(v, cart) {
      const inv = { id: uid("i"), patientId: v.patientId, apptId: v.apptId, branchId: wb, createdBy: me.id, date: TODAY, items: cart.map((c) => c.serviceId), ebarimt: "none" };
      const doneIds = cart.map((c) => c.planId).filter(Boolean);
      setS((p) => ({ ...p,
        records: p.records.map((r) => (r.patientId === v.patientId && r.dentistId === me.id && r.status === "draft" ? { ...r, status: "signed" } : r)),
        plans: p.plans.map((t) => (doneIds.includes(t.id) ? { ...t, status: "done" } : t)),
        appts: p.appts.map((a) => (a.id === v.apptId ? { ...a, status: "completed" } : a)),
        patients: p.patients.map((x) => (x.id === v.patientId ? { ...x, last: TODAY } : x)),
        invoices: [inv, ...p.invoices], audit: [log("Үзлэг баталгаажуулсан", "medical_records"), log("Нэхэмжлэх үүсгэсэн", "invoices"), ...p.audit] }));
      setVisit(null);
      say(`Үзлэг баталгаажлаа. ${fmt(invTotal(inv))}-ийн нэхэмжлэх кассад очлоо.`);
    },
    orderXray(patientId, tooth, modality) {
      setS((p) => ({ ...p, xrays: [{ id: uid("x"), patientId, branchId: wb, tooth, modality, status: "ordered", orderedBy: me.id, date: TODAY }, ...p.xrays], audit: [log("Рентген захиалсан", "xray_images"), ...p.audit] }));
      setModal(null); say("Рентгений захиалга рентгенчийн жагсаалтад орлоо.");
    },
    captureXray(id) { setS((p) => ({ ...p, xrays: p.xrays.map((x) => (x.id === id ? { ...x, status: "captured" } : x)), audit: [log("Рентген зураг оруулсан", "xray_images"), ...p.audit] })); say("Зураг хадгалагдлаа. Захиалсан эмчид харагдана."); },
    pay(inv, method, amount) {
      const full = paidOf(inv.id) + amount >= invTotal(inv);
      setS((p) => ({ ...p, payments: [...p.payments, { id: uid("y"), invoiceId: inv.id, method, amount, status: "confirmed", at: TODAY, by: me.id }],
        invoices: p.invoices.map((i) => (i.id === inv.id && full ? { ...i, ebarimt: "pending" } : i)), audit: [log("Төлбөр бүртгэсэн: " + METHODS[method], "payments"), ...p.audit] }));
      setModal(null);
      say(full ? `${fmt(amount)} төлөгдлөө. И-Баримт илгээж байна.` : `${fmt(amount)} төлөгдлөө. Үлдэгдэл ${fmt(invTotal(inv) - paidOf(inv.id) - amount)}.`);
      if (full) setTimeout(() => setS((p) => ({ ...p, invoices: p.invoices.map((i) => (i.id === inv.id ? { ...i, ebarimt: "issued" } : i)), audit: [log("И-Баримт олгосон", "invoices"), ...p.audit] })), 1600);
    },
    sms(id, kind) { setS((p) => ({ ...p, sms: [...p.sms, { patientId: id, kind, date: TODAY }], audit: [log("SMS илгээсэн", "sms_log"), ...p.audit] })); say("SMS илгээгдлээ."); },
  };

  const badge = {
    requests: s.requests.filter((r) => inBr(r) && r.status === "new").length,
    billing: s.invoices.filter((i) => inBr(i) && invStatus(i) !== "paid").length,
    visit: s.appts.filter((a) => a.dentistId === me.id && a.date === TODAY && a.status === "arrived").length,
    xray: s.xrays.filter((x) => inBr(x) && x.status === "ordered" && (role === "radiologist" || treats(x.patientId))).length,
  };
  const ctx = { s, me, role, can, act, br, wb, inBr, day, setDay, patient, paidOf, invStatus, setDrawer, setModal, go, openPatient, pid, visit, setVisit, say, myBranches, setPal };
  const grp = (g) => views.filter((v) => VIEWS[v][2] === g);
  const NavBtn = ({ v }) => (
    <button className={"nav" + (cur === v || (cur === "patient" && v === "patients") ? " on" : "")} onClick={() => go(v)} aria-current={cur === v ? "page" : undefined}>
      <Icon n={VIEWS[v][1]} /><span className="l">{VIEWS[v][0]}</span>{badge[v] > 0 && <span className="badge">{badge[v]}</span>}
    </button>
  );

  return (
    <Ctx.Provider value={ctx}>
      <style>{CSS}</style>
      <div className="app">
        <nav className="side" aria-label="Үндсэн цэс">
          <div className="brand"><div className="logo">Ү</div><div><b>Үжин Дент</b><small>Эмнэлгийн систем</small></div></div>
          {grp(0).length > 0 && <div className="navlbl">Өдөр тутам</div>}
          {grp(0).map((v) => <NavBtn key={v} v={v} />)}
          {grp(1).length > 0 && <div className="navlbl">Удирдлага</div>}
          {grp(1).map((v) => <NavBtn key={v} v={v} />)}
          <div className="sidefoot">
            <div className="me">
              <div className="av">{initials(me.name)}</div>
              <div className="grow"><b style={{ fontWeight: 600 }}>{me.name}</b><small>{ROLES[role].label}, солих</small></div>
              <select value={meId} onChange={(e) => setMeId(e.target.value)} aria-label="Нэвтэрсэн хэрэглэгч (жишээ)">
                {STAFF.map((u) => <option key={u.id} value={u.id}>{u.name} · {ROLES[u.role].label}</option>)}
              </select>
            </div>
          </div>
        </nav>
        <div className="main">
          <header className="top">
            {role !== "sysadmin" && <button className="cmd" onClick={() => setPal(true)}><Icon n="search" /><span>Өвчтөн хайх, үйлдэл хийх</span><kbd>Ctrl K</kbd></button>}
            <div className="grow" />
            {myBranches.length > 1 && (
              <select className="btn" value={br} onChange={(e) => setBranch(e.target.value)} aria-label="Салбар">
                <option value="all">Бүх салбар</option>{myBranches.map((b) => <option key={b} value={b}>{bname(b)}</option>)}
              </select>
            )}
            {myBranches.length === 1 && <Chip>{bname(myBranches[0])}</Chip>}
            {can.book && <button className="btn pri" onClick={() => setModal({ type: "appt" })}><Icon n="plus" />Цаг нэмэх</button>}
          </header>
          <main className="content">
            {cur === "today" && <Today />}{cur === "requests" && <Requests />}{cur === "visit" && <Visit />}{cur === "patients" && <Patients />}
            {cur === "patient" && <PatientPage key={pid} />}{cur === "xray" && <Xray />}{cur === "billing" && <Billing />}{cur === "recall" && <Recall />}
            {cur === "reports" && <Reports />}{cur === "settings" && <Settings />}
          </main>
        </div>
      </div>
      {drawer && <PatientDrawer id={drawer} />}
      {modal?.type === "appt" && <ApptModal m={modal} />}
      {modal?.type === "pay" && <PayModal inv={s.invoices.find((i) => i.id === modal.id)} />}
      {modal?.type === "patient" && <PatientModal m={modal} />}
      {modal?.type === "xray" && <XrayModal m={modal} />}
      {pal && <Palette />}
      {toast && <div className="toast" role="status"><span>{toast.msg}</span>{toast.action && <button onClick={() => { toast.action.fn(); setToast(null); }}>{toast.action.label}</button>}</div>}
      <div className="demo">Жишээ өгөгдөл. Бодит өвчтөний мэдээлэл биш.</div>
    </Ctx.Provider>
  );
}

/* ═══════════ КОМАНДЫН МӨР (Ctrl K) ═══════════ */
function Palette() {
  const { s, role, can, setPal, setModal, go, openPatient } = useApp();
  const [q, setQ] = useState(""); const [i, setI] = useState(0);
  const k = q.trim().toLowerCase();
  const acts = [
    can.book && { g: "Үйлдэл", l: "Цаг нэмэх", ic: "plus", fn: () => { setPal(false); setModal({ type: "appt" }); } },
    can.desk && { g: "Үйлдэл", l: "Шинэ өвчтөн бүртгэх", ic: "user", fn: () => { setPal(false); setModal({ type: "patient", name: q }); } },
    ...ROLES[role].views.map((v) => ({ g: "Очих", l: VIEWS[v][0], ic: VIEWS[v][1], fn: () => go(v) })),
  ].filter(Boolean).filter((a) => !k || a.l.toLowerCase().includes(k));
  const pats = (k ? s.patients.filter((p) => (p.name + p.phone + p.no).toLowerCase().includes(k)) : s.patients.slice(0, 4))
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

/* ═══════════ ХУВААРЬ ═══════════ */
function Today() {
  const { s, me, role, can, inBr, day, setDay, patient, setDrawer, setModal, invStatus, go, act, br } = useApp();
  const [drag, setDrag] = useState(null); const [over, setOver] = useState(null);
  const appts = s.appts.filter((a) => a.date === day && inBr(a) && (role !== "dentist" || a.dentistId === me.id));
  const cols = role === "dentist" ? [me] : DENTISTS.filter((d) => br === "all" || d.branches.includes(br));
  const shift = (n) => { const d = new Date(day + "T00:00:00"); d.setDate(d.getDate() + n); setDay(iso(d)); };
  const now = new Date(), nowMin = now.getHours() * 60 + now.getMinutes(), showNow = day === TODAY && nowMin > 540 && nowMin < 1080;
  const live = appts.filter((a) => !["cancelled", "no_show"].includes(a.status));
  const waiting = appts.filter((a) => a.status === "arrived").sort((a, b) => (a.arrivedAt || 0) - (b.arrivedAt || 0));
  const newReq = s.requests.filter((r) => inBr(r) && r.status === "new");
  const unpaid = s.invoices.filter((i) => inBr(i) && invStatus(i) !== "paid");
  const wait = (a) => Math.max(0, Math.round((Date.now() - (a.arrivedAt || Date.now())) / 60000));
  const load = (d) => Math.round(live.filter((a) => a.dentistId === d.id).reduce((t, a) => t + a.dur, 0) / 540 * 100);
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
            {cols.map((d) => <div key={d.id} className="hd"><div className="av">{initials(d.name)}</div><div className="grow"><b>{d.name}</b><small>{d.title}</small><div className="meter" title={"Ачаалал " + load(d) + "%"}><i style={{ width: load(d) + "%" }} /></div></div></div>)}
            <div className="tcol">{SLOTS.map((t) => <div key={t} className="t">{t.endsWith("00") ? t : ""}</div>)}</div>
            {cols.map((d) => (
              <div key={d.id} className="col">
                {SLOTS.map((t) => can.book
                  ? <button key={t} className={"slot can" + (over === d.id + t ? " over" : "")} aria-label={`${d.name}, ${t} цаг нэмэх`} onClick={() => setModal({ type: "appt", dentistId: d.id, time: t, date: day })}
                      onDragOver={(e) => { if (drag) { e.preventDefault(); setOver(d.id + t); } }} onDragLeave={() => setOver(null)} onDrop={(e) => { e.preventDefault(); drop(d, t); }}>{over === d.id + t ? t + " руу зөөх" : ""}</button>
                  : <div key={t} className="slot" />)}
                {showNow && <div className="now" style={{ top: (nowMin - 540) / 30 * ROW }} />}
                {appts.filter((a) => a.dentistId === d.id).map((a) => (
                  <button key={a.id} className={"ap " + a.status + (drag === a.id ? " drag" : "")} style={{ top: (toMin(a.time) - 540) / 30 * ROW + 2, height: a.dur / 30 * ROW - 4 }}
                    draggable={can.desk && a.status === "confirmed"} onDragStart={(e) => { e.dataTransfer.setData("text/plain", a.id); e.dataTransfer.effectAllowed = "move"; setDrag(a.id); }} onDragEnd={() => { setDrag(null); setOver(null); }}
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
                  {role === "dentist" ? <button className="btn sm pri" onClick={() => act.startVisit(a)}>Үзлэг эхлүүлэх</button> : <Chip tone={wait(a) >= 15 ? "pink" : "gold"}>{wait(a)} мин</Chip>}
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

/* ═══════════ ВЭБ ХҮСЭЛТ ═══════════ */
function Requests() {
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

/* ═══════════ ЦАГ НЭМЭХ ЦОНХ ═══════════ */
function ApptModal({ m }) {
  const { s, me, role, act, setModal, wb, myBranches } = useApp();
  const req = m.req;
  const match = req ? s.patients.filter((p) => p.phone === req.phone) : [];
  const [f, setF] = useState({
    patientId: m.patientId || (req ? match[0]?.id || "new" : s.patients[0].id),
    dentistId: role === "dentist" ? me.id : m.dentistId || DENTISTS[0].id,
    date: m.date || req?.date || TODAY, time: m.time || req?.time || "12:00", dur: 30, branchId: req?.branchId || wb, type: req ? WEB_SVC[req.service] : "Үзлэг",
  });
  const [err, setErr] = useState("");
  const set = (k) => (e) => { setErr(""); setF({ ...f, [k]: e.target.value }); };
  const days = Array.from({ length: 10 }, (_, i) => dayISO(i)).filter((d) => new Date(d + "T00:00:00").getDay() !== 0);
  if (!days.includes(f.date)) days.unshift(f.date);
  const submit = () => { const e = act.addAppt(f, req); if (e) setErr(e); };
  return (
    <>
      <div className="scrim top" onClick={() => setModal(null)} />
      <div className="modal" role="dialog" aria-modal="true" aria-label="Цаг нэмэх">
        <button className="x" onClick={() => setModal(null)} aria-label="Хаах">×</button>
        <h2>{req ? "Хүсэлтийг цаг болгох" : "Цаг нэмэх"}</h2>
        {req && <p className="hint">{req.name}, {phoneFmt(req.phone)}. {WEB_SVC[req.service]}.</p>}
        <Fld label="Өвчтөн">
          <select value={f.patientId} onChange={set("patientId")}>
            {req && match.map((p) => <option key={p.id} value={p.id}>Бүртгэлтэй: {p.name} ({p.no})</option>)}
            {req && <option value="new">Шинэ өвчтөн: {req.name}</option>}
            {!req && s.patients.map((p) => <option key={p.id} value={p.id}>{p.name} ({phoneFmt(p.phone)})</option>)}
          </select>
        </Fld>
        {req && match.length > 0 && <p className="hint">Утас таарсан ч автоматаар нэгтгэхгүй. Нэг дугаарыг гэр бүлээрээ хэрэглэдэг тул та сонгоно.</p>}
        <div className="row">
          <Fld label="Эмч"><select value={f.dentistId} onChange={set("dentistId")} disabled={role === "dentist"}>{DENTISTS.filter((d) => d.branches.includes(f.branchId)).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></Fld>
          <Fld label="Төрөл"><select value={f.type} onChange={set("type")}>{["Үзлэг", "Ломбо", "Сувгийн эмчилгээ", "Цэвэрлэгээ", "Хүүхдийн үзлэг", "Шүд авалт", "Бүрээс", ...Object.values(WEB_SVC)].filter((v, i, a) => a.indexOf(v) === i).map((t) => <option key={t}>{t}</option>)}</select></Fld>
        </div>
        <div className="row">
          <Fld label="Өдөр"><select value={f.date} onChange={set("date")}>{days.map((d) => <option key={d} value={d}>{dayLabel(d)}</option>)}</select></Fld>
          <Fld label="Эхлэх цаг"><select value={f.time} onChange={set("time")}>{SLOTS.map((t) => <option key={t}>{t}</option>)}</select></Fld>
          <Fld label="Үргэлжлэх"><select value={f.dur} onChange={set("dur")}>{[30, 45, 60, 90].map((d) => <option key={d} value={d}>{d} минут</option>)}</select></Fld>
        </div>
        {myBranches.length > 1 && <Fld label="Салбар"><select value={f.branchId} onChange={set("branchId")}>{myBranches.map((b) => <option key={b} value={b}>{bname(b)}</option>)}</select></Fld>}
        {err && <div className="err" role="alert">{err}</div>}
        <div className="acts"><button className="btn" onClick={() => setModal(null)}>Болих</button><button className="btn pri" onClick={submit}>Цаг баталгаажуулах</button></div>
      </div>
    </>
  );
}

/* ═══════════ ӨНӨӨДРИЙН ҮЗЛЭГИЙН АЛХАМ (самбар, картад хоёуланд) ═══════════ */
function VisitCard({ id }) {
  const { s, me, role, can, act, setModal, invStatus, paidOf } = useApp();
  const today = s.appts.find((a) => a.patientId === id && a.date === TODAY && !["cancelled", "no_show"].includes(a.status));
  if (!today || role === "radiologist") return null;
  const inv = s.invoices.find((i) => i.apptId === today.id);
  const paid = inv && invStatus(inv) === "paid";
  const stage = today.status === "confirmed" ? 0 : today.status === "arrived" ? 1 : !paid ? 2 : 3;
  return (
    <div className="visit">
      <b>Өнөөдөр {today.time}, {uname(today.dentistId)}</b>
      <div className="steps">{["Баталгаажсан", "Ирсэн", "Үзлэг дууссан", "Төлсөн"].map((t, i) => <div key={t} className={i < stage || stage === 3 ? "done" : i === stage ? "cur" : ""}>{t}</div>)}</div>
      <div className="flex">
        {stage === 0 && can.desk && <><button className="btn sm pri" onClick={() => act.apptStatus(today.id, "arrived")}>Ирснийг тэмдэглэх</button><button className="btn sm ghost warn" onClick={() => act.apptStatus(today.id, "no_show")}>Ирээгүй</button><button className="btn sm ghost warn" onClick={() => act.apptStatus(today.id, "cancelled")}>Цуцлах</button></>}
        {stage <= 1 && role === "dentist" && today.dentistId === me.id && <button className="btn sm pri" onClick={() => act.startVisit(today)}>Үзлэг эхлүүлэх</button>}
        {stage === 0 && role === "manager" && <span className="hint">Ресепшн ирснийг тэмдэглэнэ.</span>}
        {stage === 1 && role !== "dentist" && <span className="hint">Эмч үзлэгээ баталгаажуулмагц нэхэмжлэх гарна.</span>}
        {stage === 2 && inv && can.takePay && <button className="btn sm pri" onClick={() => setModal({ type: "pay", id: inv.id })}>Төлбөр авах, {fmt(invTotal(inv) - paidOf(inv.id))}</button>}
        {stage === 2 && !(inv && can.takePay) && <span className="hint">{inv ? "Кассын төлбөр хүлээгдэж байна." : "Нэхэмжлэх хараахан үүсээгүй."}</span>}
        {stage === 3 && <Chip tone="ok" dot>Төлбөр дууссан{inv.ebarimt === "issued" ? ", И-Баримт олгосон" : ""}</Chip>}
      </div>
    </div>
  );
}
function InvChip({ inv }) {
  const { invStatus } = useApp(); const st = invStatus(inv);
  return st === "paid" ? <Chip tone="ok" dot>{inv.ebarimt === "issued" ? "Төлсөн, баримттай" : inv.ebarimt === "pending" ? "Төлсөн, баримт илгээж байна" : "Төлсөн"}</Chip>
    : st === "partial" ? <Chip tone="gold" dot>Хэсэгчлэн төлсөн</Chip> : <Chip tone="pink" dot>Төлөгдөөгүй</Chip>;
}

/* ═══════════ ӨВЧТӨНИЙ ТОВЧ САМБАР ═══════════ */
function PatientDrawer({ id }) {
  const { s, role, can, patient, setDrawer, setModal, openPatient, paidOf } = useApp();
  const p = patient(id); if (!p) return null;
  const next = s.appts.filter((a) => a.patientId === id && a.date >= TODAY && a.status === "confirmed").sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];
  const due = s.invoices.filter((i) => i.patientId === id).reduce((t, i) => t + Math.max(0, invTotal(i) - paidOf(i.id)), 0);
  const plans = s.plans.filter((t) => t.patientId === id && t.status === "planned");
  const clinical = can.clinical(id);
  return (
    <>
      <div className="scrim" onClick={() => setDrawer(null)} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={p.name}>
        <div className="dhead">
          <button className="x" onClick={() => setDrawer(null)} aria-label="Хаах">×</button>
          <div className="flex" style={{ flexWrap: "nowrap", gap: 12, paddingRight: 36 }}><div className="av lg">{initials(p.name)}</div><div><h2>{p.name}</h2><div className="hint">{p.no}{p.dob ? `, ${age(p.dob)} настай` : ""}</div></div></div>
        </div>
        <div className="dbody">
          {(clinical || role === "radiologist") && p.allergy && <div className="alert"><Icon n="warn" />Харшил: {p.allergy}</div>}
          <VisitCard id={id} />
          <dl className="kv">
            {role !== "radiologist" && <><dt>Утас</dt><dd>{phoneFmt(p.phone)}</dd></>}
            {role !== "radiologist" && <><dt>Дараагийн цаг</dt><dd>{next ? `${dayLabel(next.date)} ${next.time}` : "Байхгүй"}</dd></>}
            <dt>Сүүлийн үзлэг</dt><dd>{p.last ? nice(p.last) : "Үзүүлээгүй"}</dd>
            {can.billing && <><dt>Төлөх үлдэгдэл</dt><dd style={{ color: due ? "var(--pink-deep)" : undefined }}>{fmt(due)}</dd></>}
            {clinical && <><dt>Төлөвлөсөн эмчилгээ</dt><dd>{plans.length ? `${plans.length}, ${fmt(plans.reduce((t, x) => t + svc(x.serviceId).price, 0))}` : "Байхгүй"}</dd></>}
          </dl>
          {!clinical && role !== "radiologist" && <Lock>{role === "dentist" ? "Танд энэ өвчтөнтэй цаг байхгүй тул эмчилгээний түүх нээгдэхгүй." : "Онош, рентген таны эрхэд харагдахгүй."}</Lock>}
        </div>
        <div className="dfoot">
          <button className="btn pri" onClick={() => openPatient(id)}>Картыг нээх</button>
          {can.book && <button className="btn" onClick={() => setModal({ type: "appt", patientId: id })}>Цаг өгөх</button>}
        </div>
      </aside>
    </>
  );
}

/* ═══════════ ШҮДНИЙ ЗУРАГЛАЛ ═══════════ */
const UP = ["18", "17", "16", "15", "14", "13", "12", "11", "21", "22", "23", "24", "25", "26", "27", "28"];
const LO = ["48", "47", "46", "45", "44", "43", "42", "41", "31", "32", "33", "34", "35", "36", "37", "38"];
const surfMap = (t) => { const q = t[0], up = q === "1" || q === "2", mr = q === "1" || q === "4"; return { T: up ? "B" : "L", B: up ? "L" : "B", R: mr ? "M" : "D", L: mr ? "D" : "M", C: "O" }; };
const POLY = { T: "0,0 30,0 21,9 9,9", R: "30,0 30,30 21,21 21,9", B: "30,30 0,30 9,21 21,21", L: "0,30 0,0 9,9 9,21", C: "9,9 21,9 21,21 9,21" };
function ToothSvg({ tooth, recs, pick, onPick, pickColor }) {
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
function Odonto({ recs, sel, onSel }) {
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

/* ═══════════ ҮЗЛЭГ (ЭМЧ) ═══════════ */
function Visit() {
  const { s, me, act, patient, visit, setVisit, setDrawer, setModal } = useApp();
  const blank = { tooth: null, surfaces: [], cond: "", dx: "", note: "", svcId: "", when: "today" };
  const [f, setF] = useState(blank);
  const [cart, setCart] = useState([{ key: "k0", serviceId: "s1", tooth: "" }]);
  const [pick, setPick] = useState("s2");
  useEffect(() => { setF(blank); setCart([{ key: "k0", serviceId: "s1", tooth: "" }]); }, [visit?.apptId]);
  const mine = s.appts.filter((a) => a.dentistId === me.id && a.date === TODAY && ["arrived", "confirmed"].includes(a.status)).sort((a, b) => (a.status === "arrived" ? 0 : 1) - (b.status === "arrived" ? 0 : 1) || a.time.localeCompare(b.time));
  if (!visit) return (
    <>
      <div className="head"><div><h1>Үзлэг</h1><p>Өвчтөнөө сонгож үзлэгээ эхлүүлнэ. Ирсэн өвчтөн дээд талд.</p></div></div>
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
  const all = s.records.filter((r) => r.patientId === p.id);
  const drafts = all.filter((r) => r.status === "draft" && r.dentistId === me.id);
  const hist = all.filter((r) => r.status === "signed");
  const plans = s.plans.filter((t) => t.patientId === p.id && t.status === "planned" && !cart.some((c) => c.planId === t.id));
  const total = cart.reduce((t, c) => t + svc(c.serviceId).price, 0);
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
              <button className="btn sm ghost warn" onClick={() => act.delRecord(r.id)}>Устгах</button>
            </div>
          ))}
          <b style={{ marginTop: 4 }}>Өнөөдөр хийсэн</b>
          {cart.map((c) => (
            <div key={c.key} className="flex" style={{ flexWrap: "nowrap" }}>
              <span className="grow">{svc(c.serviceId).name}{c.tooth ? <span className="hint"> шүд {c.tooth}</span> : null}</span><span className="num">{fmt(svc(c.serviceId).price)}</span>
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
                <span className="grow">{svc(t.serviceId).name}<span className="hint"> шүд {t.tooth}, {fmt(svc(t.serviceId).price)}</span></span>
                <button className="btn sm" onClick={() => setCart([...cart, { key: uid("k"), serviceId: t.serviceId, tooth: t.tooth, planId: t.id }])}>Өнөөдөр хийлээ</button>
              </div>
            ))}
          </>}
          <div className="flex" style={{ justifyContent: "space-between", borderTop: "1px solid var(--line)", paddingTop: 10 }}><b>Нийт</b><b className="serif" style={{ fontSize: 21, fontWeight: 400 }}>{fmt(total)}</b></div>
          <button className="btn pri" disabled={!cart.length} onClick={() => act.signVisit(visit, cart)}>Баталгаажуулж, кассад илгээх</button>
          <p className="hint">{!cart.length ? "Дор хаяж нэг үйлчилгээ нэмнэ." : "Баталгаажсаны дараа тэмдэглэлийг засахгүй. Засвар шинэ мөрөөр орно."}</p>
        </div>
      </div>
    </>
  );
}

/* ═══════════ ӨВЧТӨНИЙ ЖАГСААЛТ ═══════════ */
function Patients() {
  const { s, role, can, openPatient, setModal } = useApp();
  const [q, setQ] = useState("");
  const list = s.patients.filter((p) => (p.name + p.phone + p.no).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <div className="head">
        <div><h1>Өвчтөн</h1><p>Бүх салбарт нэг бүртгэл. {s.patients.length} өвчтөн.</p></div>
        <div className="flex">
          <Fld label=""><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Жагсаалтаас шүүх" aria-label="Жагсаалтаас шүүх" style={{ width: 220 }} /></Fld>
          {can.desk && <button className="btn pri" onClick={() => setModal({ type: "patient" })}><Icon n="plus" />Шинэ өвчтөн</button>}
        </div>
      </div>
      <div className="panel" style={{ overflow: "hidden" }}>
        <table className="tbl">
          <thead><tr><th>Нэр</th><th>Дугаар</th>{role !== "radiologist" && <th>Утас</th>}<th>Нас</th><th>Сүүлийн үзлэг</th></tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id} className="click" tabIndex={0} onClick={() => openPatient(p.id)} onKeyDown={(e) => e.key === "Enter" && openPatient(p.id)}>
                <td><div className="flex" style={{ flexWrap: "nowrap" }}><div className="av">{initials(p.name)}</div><b style={{ fontWeight: 600 }}>{p.name}</b>{(can.clinical(p.id) || role === "radiologist") && p.allergy && <Chip tone="pink">Харшил</Chip>}</div></td>
                <td className="keep">{p.no}</td>{role !== "radiologist" && <td>{phoneFmt(p.phone)}</td>}<td>{p.dob ? age(p.dob) : ""}</td><td>{p.last || "Үзүүлээгүй"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <div className="empty">Тохирох өвчтөн алга.</div>}
      </div>
    </>
  );
}
function PatientModal({ m }) {
  const { s, act, setModal, openPatient } = useApp();
  const [f, setF] = useState({ name: m.name || "", phone: "", dob: "" });
  const key = f.name.trim().toLowerCase().replace(/^.\.\s*/, "");
  const similar = s.patients.filter((p) => (f.phone.length === 8 && p.phone === f.phone) || (key.length >= 3 && p.name.toLowerCase().includes(key)));
  const ok = f.name.trim().length >= 2 && /^\d{8}$/.test(f.phone);
  return (
    <>
      <div className="scrim top" onClick={() => setModal(null)} />
      <div className="modal" role="dialog" aria-modal="true" aria-label="Шинэ өвчтөн">
        <button className="x" onClick={() => setModal(null)} aria-label="Хаах">×</button>
        <h2>Шинэ өвчтөн</h2>
        <Fld label="Овгийн эхний үсэг, нэр"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Б. Жишээ" autoFocus /></Fld>
        <div className="row">
          <Fld label="Утас"><input value={f.phone} inputMode="numeric" maxLength={8} onChange={(e) => setF({ ...f, phone: e.target.value.replace(/\D/g, "") })} placeholder="8 орон" /></Fld>
          <Fld label="Төрсөн огноо"><input type="date" value={f.dob} onChange={(e) => setF({ ...f, dob: e.target.value })} /></Fld>
        </div>
        {similar.length > 0 && (
          <div className="visit">
            <b>Төстэй бүртгэл байна</b><p className="hint" style={{ margin: "2px 0 8px" }}>Ижил хүн бол шинээр бүртгэхгүйгээр нээнэ үү.</p>
            {similar.map((p) => <div key={p.id} className="item" style={{ padding: "6px 0" }}><div className="grow"><b>{p.name}</b><small>{phoneFmt(p.phone)}, {p.dob}</small></div><button className="btn sm" onClick={() => { setModal(null); openPatient(p.id); }}>Энэ өвчтөнийг нээх</button></div>)}
          </div>
        )}
        <div className="acts"><button className="btn" onClick={() => setModal(null)}>Болих</button><button className="btn pri" disabled={!ok} onClick={() => act.addPatient(f)}>{similar.length ? "Өөр хүн, шинээр бүртгэх" : "Өвчтөн бүртгэх"}</button></div>
      </div>
    </>
  );
}

/* ═══════════ ӨВЧТӨНИЙ КАРТ ═══════════ */
function PatientPage() {
  const { s, role, can, act, pid, patient, go, setModal, paidOf } = useApp();
  const p = patient(pid);
  const clinical = can.clinical(pid), xok = can.xray(pid), desk = can.billing;
  const tabs = [["over", "Тойм"], role !== "radiologist" && ["chart", "Шүдний зураглал"], ["xray", "Рентген"], desk && ["bill", "Төлбөр"], desk && ["msg", "Мэдэгдэл"]].filter(Boolean);
  const [tab, setTab] = useState(role === "radiologist" ? "xray" : "over");
  if (!p) return null;
  const appts = s.appts.filter((a) => a.patientId === pid);
  const recs = s.records.filter((r) => r.patientId === pid && r.status === "signed");
  const plans = s.plans.filter((t) => t.patientId === pid);
  const invs = s.invoices.filter((i) => i.patientId === pid);
  const xr = s.xrays.filter((x) => x.patientId === pid);
  const sms = s.sms.filter((x) => x.patientId === pid);
  const due = invs.reduce((t, i) => t + Math.max(0, invTotal(i) - paidOf(i.id)), 0);
  const events = [
    ...(role !== "radiologist" ? appts.map((a) => ({ d: a.date + " " + a.time, t: `Цаг: ${a.type}`, x: `${AST[a.status][0]}, ${uname(a.dentistId)}, ${bname(a.branchId)}`, c: "var(--peri)" })) : []),
    ...(clinical ? recs.map((r) => ({ d: r.date + " 23", t: recTitle(r), x: r.dx, c: COND[r.cond].c })) : []),
    ...(desk ? invs.map((i) => ({ d: i.date + " 24", t: `Нэхэмжлэх ${fmt(invTotal(i))}`, x: i.items.map((x) => svc(x).name).join(", "), c: "var(--ok)" })) : []),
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
          {clinical && <button className="btn" onClick={() => setModal({ type: "xray", patientId: pid })}>Рентген захиалах</button>}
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
              {desk && <><dt>Төлөх үлдэгдэл</dt><dd style={{ color: due ? "var(--pink-deep)" : undefined }}>{fmt(due)}</dd></>}
              {clinical && <><dt>Төлөвлөсөн эмчилгээ</dt><dd>{plans.filter((t) => t.status === "planned").length}</dd></>}
            </dl>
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
                {[...recs].reverse().map((r) => <div className="rec" key={r.id} style={{ borderLeftColor: COND[r.cond].c }}><b>{recTitle(r)}</b><div>{r.dx}{r.note ? ". " + r.note : ""}</div><small>{nice(r.date)}, {uname(r.dentistId)}, {bname(r.branchId)}</small></div>)}
              </div>
            </div>
          </div>
          <div className="panel"><h3>Эмчилгээний төлөвлөгөө</h3>
            <div className="list" style={{ marginTop: 8 }}>
              {plans.length === 0 && <div className="empty">Төлөвлөсөн эмчилгээ алга. Үзлэгийн үед "Дараа хийх" гэж нэмнэ.</div>}
              {plans.map((t) => <div className="item" key={t.id}><div className="grow"><b>{svc(t.serviceId).name}</b><small>Шүд {t.tooth}, {fmt(svc(t.serviceId).price)}</small></div>{t.status === "done" ? <Chip tone="ok" dot>Хийсэн</Chip> : <><Chip tone="gold" dot>Төлөвлөсөн</Chip><button className="btn sm ghost warn" onClick={() => act.delPlan(t.id)}>Хасах</button></>}</div>)}
              {plans.some((t) => t.status === "planned") && <div className="item"><div className="grow"><b>Үлдсэн төсөв</b></div><b className="serif" style={{ fontWeight: 400, fontSize: 18 }}>{fmt(plans.filter((t) => t.status === "planned").reduce((a, t) => a + svc(t.serviceId).price, 0))}</b></div>}
            </div>
          </div>
        </div>
      ) : <Lock>{role === "dentist" ? "Танд энэ өвчтөнтэй цаг байхгүй тул зураглал нээгдэхгүй." : "Шүдний зураглал, онош таны эрхэд харагдахгүй."}</Lock>)}
      {tab === "xray" && (xok ? (xr.length ? <div className="xgrid">{xr.map((x) => <XrayThumb key={x.id} x={x} />)}</div> : <div className="panel"><div className="empty">Рентген зураг алга.</div></div>) : <Lock>Рентген зураг таны эрхэд харагдахгүй.</Lock>)}
      {tab === "bill" && (
        <div className="panel" style={{ overflow: "hidden" }}>
          <table className="tbl"><thead><tr><th>Огноо</th><th>Төлөв</th><th>Үйлчилгээ</th><th className="num">Нийт</th><th className="num">Төлсөн</th><th /></tr></thead>
            <tbody>{invs.map((i) => <tr key={i.id}><td>{nice(i.date)}</td><td className="keep"><InvChip inv={i} /></td><td>{i.items.map((x) => svc(x).name).join(", ")}</td><td className="num">{fmt(invTotal(i))}</td><td className="num">{fmt(paidOf(i.id))}</td><td className="keep num">{paidOf(i.id) < invTotal(i) && can.takePay && <button className="btn sm pri" onClick={() => setModal({ type: "pay", id: i.id })}>Төлбөр авах</button>}</td></tr>)}</tbody></table>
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
            <div className="flex" style={{ flexWrap: "nowrap" }}><div className="grow"><b style={{ fontWeight: 500 }}>Цагийн сануулга</b><div className="hint">Цагийн өмнөх өдөр нэг SMS</div></div><Switch on={p.sms} onChange={(v) => act.pref(pid, "sms", v)} label="Цагийн сануулга" /></div>
            <div className="flex" style={{ flexWrap: "nowrap" }}><div className="grow"><b style={{ fontWeight: 500 }}>Үзлэгийн урилга</b><div className="hint">6 сар тутам нэг SMS</div></div><Switch on={p.recall} onChange={(v) => act.pref(pid, "recall", v)} label="Үзлэгийн урилга" /></div>
            <p className="hint">Өвчтөн ирэхдээ таблет дээр сонгосон. Утсаар хүсвэл эндээс өөрчилнө.</p>
            {can.desk && <button className="btn" disabled={!p.sms} onClick={() => act.sms(pid, "Цагийн сануулга")}>Сануулга илгээх</button>}
            {!p.sms && <p className="hint">Өвчтөн сануулга авахыг зөвшөөрөөгүй.</p>}
          </div>
        </div>
      )}
    </>
  );
}

/* ═══════════ РЕНТГЕН ═══════════ */
const MOD = { IO: "Шүдний зураг (IO)", PX: "Панорама (PX)" };
function XrayThumb({ x }) {
  const pano = x.modality === "PX";
  return (
    <div className="xr">
      <svg viewBox="0 0 200 120" role="img" aria-label={MOD[x.modality]}>
        {x.status === "ordered" ? <text x="100" y="64" textAnchor="middle" fill="#9AA3B2" fontSize="11">Зураг хүлээгдэж байна</text> : pano ? <>
          <path d="M20 52Q100 14 180 52Q100 42 20 52Z" fill="#8E97A6" opacity=".5" /><path d="M20 70Q100 108 180 70Q100 80 20 70Z" fill="#8E97A6" opacity=".5" />
          {[...Array(14)].map((_, i) => <rect key={i} x={26 + i * 11} y={45 - Math.sin(i / 13 * Math.PI) * 6} width="8" height="13" rx="3" fill="#E7EAF0" opacity=".85" />)}
          {[...Array(14)].map((_, i) => <rect key={"b" + i} x={26 + i * 11} y={65 + Math.sin(i / 13 * Math.PI) * 6} width="8" height="13" rx="3" fill="#E7EAF0" opacity=".85" />)}
        </> : <>
          <rect x="58" y="16" width="84" height="88" rx="8" fill="#8E97A6" opacity=".35" /><rect x="88" y="26" width="24" height="40" rx="9" fill="#E7EAF0" opacity=".9" />
          <path d="M92 66L96 94M108 66L104 94" stroke="#E7EAF0" strokeWidth="7" strokeLinecap="round" opacity=".9" />
        </>}
      </svg>
      <div><b style={{ fontWeight: 600 }}>{MOD[x.modality]}</b><div className="hint">{x.tooth ? "Шүд " + x.tooth + ", " : ""}{x.date === TODAY ? "өнөөдөр" : x.date}</div></div>
    </div>
  );
}
function Xray() {
  const { s, role, inBr, patient, act, openPatient, can } = useApp();
  const vis = s.xrays.filter((x) => inBr(x) && can.xray(x.patientId));
  const todo = vis.filter((x) => x.status === "ordered"), done = vis.filter((x) => x.status === "captured");
  return (
    <>
      <div className="head"><div><h1>Рентген</h1><p>{role === "radiologist" ? "Эмчийн захиалсан зураг авах ажил." : "Таны өвчтөнүүдийн захиалга, зураг."}</p></div></div>
      <div className="panel" style={{ marginBottom: 16 }}>
        <h3>Хүлээгдэж буй захиалга</h3>
        <div className="list" style={{ marginTop: 8 }}>
          {todo.length === 0 && <div className="empty">Хүлээгдэж буй захиалга алга.</div>}
          {todo.map((x) => (
            <div className="item" key={x.id}>
              <div className="av">{initials(patient(x.patientId).name)}</div>
              <div className="grow"><button className="link" onClick={() => openPatient(x.patientId)}>{patient(x.patientId).name}</button><small>{MOD[x.modality]}{x.tooth ? ", шүд " + x.tooth : ""}. Захиалсан: {uname(x.orderedBy)}</small></div>
              {role === "radiologist" ? <button className="btn sm pri" onClick={() => act.captureXray(x.id)}>Зураг оруулах</button> : <Chip tone="gold" dot>Рентгенч хүлээж байна</Chip>}
            </div>
          ))}
        </div>
      </div>
      <div className="xgrid">{done.map((x) => <div key={x.id}><XrayThumb x={x} /><button className="link" style={{ fontSize: 13, marginTop: 6 }} onClick={() => openPatient(x.patientId)}>{patient(x.patientId).name}</button></div>)}</div>
    </>
  );
}
function XrayModal({ m }) {
  const { act, setModal, patient } = useApp();
  const [f, setF] = useState({ modality: "IO", tooth: m.tooth || "" });
  return (
    <>
      <div className="scrim top" onClick={() => setModal(null)} />
      <div className="modal" role="dialog" aria-modal="true" aria-label="Рентген захиалах">
        <button className="x" onClick={() => setModal(null)} aria-label="Хаах">×</button>
        <h2>Рентген захиалах</h2><p className="hint">{patient(m.patientId).name}</p>
        <div className="seg full">{Object.entries(MOD).map(([k, v]) => <button key={k} className={f.modality === k ? "on" : ""} onClick={() => setF({ ...f, modality: k })}>{v}</button>)}</div>
        {f.modality === "IO" && <Fld label="Шүдний дугаар (FDI)"><input value={f.tooth} onChange={(e) => setF({ ...f, tooth: e.target.value.replace(/\D/g, "").slice(0, 2) })} placeholder="26" /></Fld>}
        <div className="acts"><button className="btn" onClick={() => setModal(null)}>Болих</button><button className="btn pri" disabled={f.modality === "IO" && f.tooth.length !== 2} onClick={() => act.orderXray(m.patientId, f.modality === "IO" ? f.tooth : "", f.modality)}>Рентгенчид илгээх</button></div>
      </div>
    </>
  );
}

/* ═══════════ КАСС ═══════════ */
function Billing() {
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
                <td className="keep"><InvChip inv={i} /></td><td>{i.items.map((x) => svc(x).name).join(", ")}</td><td>{nice(i.date)}</td>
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
function QR() {
  const cells = useMemo(() => Array.from({ length: 441 }, (_, i) => { const x = i % 21, y = Math.floor(i / 21); const eye = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13); if (eye) { const ex = x > 13 ? x - 14 : x, ey = y > 13 ? y - 14 : y; return ex === 0 || ex === 6 || ey === 0 || ey === 6 || (ex > 1 && ex < 5 && ey > 1 && ey < 5); } return ((x * 7 + y * 13 + x * y) % 5) < 2; }), []);
  return <svg className="qr" viewBox="0 0 21 21" role="img" aria-label="QPay QR код (жишээ)">{cells.map((on, i) => on && <rect key={i} x={i % 21} y={Math.floor(i / 21)} width="1" height="1" fill="#2F3038" />)}</svg>;
}
function PayModal({ inv }) {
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
          {inv.items.map((id, i) => <div key={i} className="flex" style={{ justifyContent: "space-between", padding: "4px 0", flexWrap: "nowrap" }}><span>{svc(id).name}</span><span className="num">{fmt(svc(id).price)}</span></div>)}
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
            {n > 0 && n < rest && <p className="hint">Хэсэгчилсэн төлбөр. Үлдэх {fmt(rest - n)}. И-Баримт бүрэн төлөгдсөний дараа гарна.</p>}
            <div className="acts"><button className="btn" onClick={() => setModal(null)}>Болих</button><button className="btn pri" disabled={bad} onClick={() => act.pay(inv, method, n)}>Төлбөр бүртгэх</button></div>
          </>}
      </div>
    </>
  );
}

/* ═══════════ ДАХИН ДУУДЛАГА ═══════════ */
function Recall() {
  const { s, can, act, setModal, setDrawer } = useApp();
  const [months, setMonths] = useState(6);
  const since = (d) => Math.floor((Date.now() - new Date(d)) / 2629800000);
  const list = s.patients.filter((p) => p.last && since(p.last) >= months && !s.appts.some((a) => a.patientId === p.id && a.date >= TODAY && a.status === "confirmed")).sort((a, b) => a.last.localeCompare(b.last));
  const sent = (id) => s.sms.some((x) => x.patientId === id && x.kind === "Үзлэгийн урилга" && x.date === TODAY);
  return (
    <>
      <div className="head"><div><h1>Дахин дуудлага</h1><p>Үзлэгийн хугацаа өнгөрсөн, цаг аваагүй {list.length} өвчтөн.</p></div>
        <div className="seg">{[3, 6, 12].map((m) => <button key={m} className={months === m ? "on" : ""} onClick={() => setMonths(m)}>{m} сар</button>)}</div></div>
      <div className="panel"><div className="list">
        {list.length === 0 && <div className="empty">Энэ хугацаагаар дуудах өвчтөн алга.</div>}
        {list.map((p) => (
          <div className="item" key={p.id} style={{ flexWrap: "wrap" }}>
            <div className="av">{initials(p.name)}</div>
            <div className="grow" style={{ minWidth: 180 }}><button className="link" onClick={() => setDrawer(p.id)}>{p.name}</button><small>{phoneFmt(p.phone)}. Сүүлийн үзлэг {p.last}</small></div>
            <Chip tone={since(p.last) >= 10 ? "pink" : "gold"}>{since(p.last)} сар өнгөрсөн</Chip>
            {can.desk && (!p.recall ? <Chip>Урилга авахгүй</Chip> : sent(p.id) ? <Chip tone="ok" dot>SMS илгээсэн</Chip> : <button className="btn sm" onClick={() => act.sms(p.id, "Үзлэгийн урилга")}>SMS илгээх</button>)}
            {can.desk && <button className="btn sm pri" onClick={() => setModal({ type: "appt", patientId: p.id })}>Цаг өгөх</button>}
          </div>
        ))}
      </div></div>
      <p className="hint" style={{ marginTop: 12 }}>SMS зөвхөн урилга авахыг зөвшөөрсөн өвчтөнд очно. Текстэд онош, эмчилгээний нэр орохгүй.</p>
    </>
  );
}

/* ═══════════ ТАЙЛАН ═══════════ */
function Bars({ rows, money }) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return <div className="bars">{rows.map(([l, v]) => <div className="bar" key={l}><span>{l}</span><div><i style={{ width: Math.max(2, v / max * 100) + "%" }} /></div><b className="num" style={{ fontWeight: 500 }}>{money ? fmt(v) : v}</b></div>)}</div>;
}
function Reports() {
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

/* ═══════════ ТОХИРГОО ═══════════ */
function Settings() {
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

createRoot(document.getElementById("root")).render(<App />);
