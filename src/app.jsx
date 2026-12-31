import React, { useState, useEffect } from "react";
import { CSS } from "./styles.js";
import { Ctx } from "./context.js";
import { AST, BRANCHES, INIT, METHODS, ROLES, STAFF, TODAY, VIEWS, WEB_SVC, dayLabel } from "./data.js";
import { Chip, Icon } from "./ui.jsx";
import { bname, fmt, fromMin, initials, invTotal, toMin, uid, uname, useStaffNames } from "./utils.js";
import { ApptModal } from "./views/ApptModal.jsx";
import { Billing, PayModal } from "./views/Billing.jsx";
import { Palette } from "./views/Palette.jsx";
import { PatientDrawer } from "./views/PatientDrawer.jsx";
import { PatientPage } from "./views/PatientPage.jsx";
import { PatientModal, Patients } from "./views/Patients.jsx";
import { Recall } from "./views/Recall.jsx";
import { Reports } from "./views/Reports.jsx";
import { Requests } from "./views/Requests.jsx";
import { Settings } from "./views/Settings.jsx";
import { Today } from "./views/Today.jsx";
import { Visit } from "./views/Visit.jsx";
import { Xray, XrayModal } from "./views/Xray.jsx";

/* ═══════════ ҮНДСЭН АПП ═══════════ */
export function App() {
  const [s, setS] = useState(INIT);
  const [meId, setMeId] = useState("u3");
  useStaffNames(s.staff);
  const me = s.staff.find((u) => u.id === meId);
  const dentists = s.staff.filter((u) => u.active && (u.role === "dentist" || u.role === "head_dentist"));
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

  useEffect(() => { setDrawer(null); setModal(null); setVisit(null); setToast(null); setPal(false); setView(ROLES[s.staff.find((u) => u.id === meId).role].views[0]); }, [meId]);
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
  const isDentist = role === "dentist" || role === "head_dentist";
  /* Салбаргүй бол үгүй; салбараас гарсан эмч тэнд эмчилсэн өвчтөнийг засахгүй (эзэмшигч, 12-31) / No branch, no edits; a dentist who left a branch can't edit its patients */
  const inMyBranches = (id) => { const xs = [...s.appts, ...s.visits].filter((x) => x.patientId === id); return myBranches.length > 0 && (!xs.length || xs.some((x) => myBranches.includes(x.branchId))); };
  const treatsHere = (id) => isDentist && [...s.appts.filter((a) => a.status !== "cancelled"), ...s.visits].some((x) => x.patientId === id && x.dentistId === me.id && me.branches.includes(x.branchId));
  const treats = (id) => isDentist && (s.appts.some((a) => a.patientId === id && a.dentistId === me.id && a.status !== "cancelled") || s.visits.some((v) => v.patientId === id && v.dentistId === me.id));
  /* Удирдлага, ахлах эмч бүгдийг харна (4В, 2Б) / Manager and head dentist see all clinical data */
  const seesAll = role === "manager" || role === "head_dentist";
  const can = {
    clinical: (id) => seesAll || treats(id), xray: (id) => role === "radiologist" || seesAll || treats(id),
    billing: role === "receptionist" || role === "manager", takePay: role === "receptionist",
    book: role === "receptionist" || isDentist, desk: role === "receptionist",
    anyDentist: role === "receptionist" || role === "head_dentist",
    prices: role === "manager" || role === "head_dentist",
    recall: (id) => role === "head_dentist" || treats(id),
    schedules: role === "head_dentist",
    hours: role === "sysadmin",
    /* Эмчилгээний төлөвлөгөө, рентген захиалга: эмчилж буй эмч, ахлах эмч (өгөгдлийн сантай адил). Удирдлага зөвхөн уншина.
       Treatment plans and X-ray orders: the treating dentist or the head dentist, as in the database. The manager only reads. */
    plan: (id) => role === "head_dentist" || (role === "dentist" && treats(id)),
    /* Холбоо барих мэдээлэл, мэдэгдлийн зөвшөөрөл: ресепшн салбартаа, эмчилж буй эмч (эзэмшигч, 12-31). Удирдлага засахгүй.
       Contact details and message consent: the receptionist in their branches, the treating dentist. Not the manager. */
    contact: (id) => (role === "receptionist" && inMyBranches(id)) || treatsHere(id),
    orderXray: (id) => role === "head_dentist" || (role === "dentist" && treats(id)),
    /* Засвар: зохиогч эсвэл ахлах эмч / Corrections: the author or the head dentist */
    amend: (r) => r.status === "signed" && (role === "head_dentist" || (role === "dentist" && r.dentistId === me.id)),
    staff: role === "sysadmin",
    review: role === "head_dentist",
    /* Цаг зөөх, цуцлах: ресепшн салбартаа, эмч өөрийн, ахлах эмч бүгд, цуцлалтыг удирдлага ч хийнэ (3.1) */
    /* Үзлэг эхэлсэн цагийг зөөх, цуцлахгүй (өгөгдлийн сантай адил) / Once its visit starts, an appointment isn't moved or cancelled, as in the database */
    move: (a) => !s.visits.some((v) => v.apptId === a.id) && ((role === "receptionist" && myBranches.includes(a.branchId)) || role === "head_dentist" || (role === "dentist" && a.dentistId === me.id)),
    cancel: (a) => !s.visits.some((v) => v.apptId === a.id) && (role === "manager" || role === "head_dentist" || (role === "receptionist" && myBranches.includes(a.branchId)) || (role === "dentist" && a.dentistId === me.id)),
  };
  /* Одоогийн үнэ: түүхийн хамгийн сүүлийн мөр / Current price: the latest row in the history */
  const price = (serviceId) => s.prices.filter((x) => x.serviceId === serviceId).reduce((a, b) => (b.from >= a.from ? b : a)).price;
  const log = (action, table) => ({ id: uid("l"), at: new Date().toTimeString().slice(0, 5), by: me.id, action, table });
  const say = (msg, action) => setToast({ msg, action });
  const go = (v) => { setDrawer(null); setModal(null); setPal(false); setView(v); };
  const openPatient = (id) => { setPid(id); go("patient"); };
  const clashOf = (dentistId, date, time, dur, skip) => {
    const st = toMin(time), en = st + Number(dur);
    return s.appts.find((a) => a.id !== skip && a.dentistId === dentistId && a.date === date && !["cancelled", "no_show"].includes(a.status) && toMin(a.time) < en && st < toMin(a.time) + a.dur);
  };
  /* Нэг өвчтөн давхцсан цагтай байж болохгүй (16А) / One patient, no overlapping appointments */
  const patientClash = (patientId, date, time, dur, skip) => {
    const st = toMin(time), en = st + Number(dur);
    return s.appts.find((a) => a.id !== skip && a.patientId === patientId && a.date === date && !["cancelled", "no_show"].includes(a.status) && toMin(a.time) < en && st < toMin(a.time) + a.dur);
  };
  /* Хуваарь, баярын өдөр, 20:00, өнгөрсөн цаг (5.1) / Schedule, holidays, 20:00 close, past times */
  const slotErr = (dentistId, branchId, date, time, dur) => {
    const st = toMin(time), en = st + Number(dur);
    const hol = s.holidays.find((h) => h.date === date);
    if (hol) return `${date} бол баярын өдөр (${hol.name}). Өөр өдөр сонгоно уу.`;
    const hrs = s.clinicHours[branchId]?.[new Date(date + "T00:00:00").getDay()];
    if (!hrs) return `${bname(branchId)} салбарын ажлын цаг тохируулаагүй.`;
    const [o, c] = hrs;
    if (st < toMin(o) || en > toMin(c)) return `Эмнэлгийн ажлын цагаас гадуур. Энэ өдөр ${o}–${c} ажиллана.`;
    if (date === TODAY && st < new Date().getHours() * 60 + new Date().getMinutes()) return "Өнгөрсөн цагт цаг өгөхгүй.";
    const wd = new Date(date + "T00:00:00").getDay();
    const sc = s.schedules.find((x) => x.dentistId === dentistId && x.branchId === branchId);
    if (!dentists.some((d) => d.id === dentistId)) return `${uname(dentistId)} идэвхтэй эмч биш.`;
    if (!sc) return `${uname(dentistId)} эмч ${bname(branchId)} салбарт ажилладаггүй.`;
    if (!sc.days.includes(wd) || st < toMin(sc.start) || en > toMin(sc.end)) return `${uname(dentistId)} эмчийн хуваарьт багтахгүй (${sc.start}–${sc.end}).`;
    return null;
  };
  const clashMsg = (c) => `${uname(c.dentistId)} эмч ${c.time}–${fromMin(toMin(c.time) + c.dur)} цагт ${bname(c.branchId)} салбарт өөр өвчтөнтэй.`;

  const act = {
    addAppt(f, req) {
      const se = slotErr(f.dentistId, f.branchId, f.date, f.time, f.dur);
      if (se) return se;
      const c = clashOf(f.dentistId, f.date, f.time, f.dur);
      if (c) return clashMsg(c) + " Өөр цаг эсвэл эмч сонгоно уу.";
      const pc = f.patientId !== "new" && patientClash(f.patientId, f.date, f.time, f.dur);
      if (pc) return `Энэ өвчтөн ${pc.time}–${fromMin(toMin(pc.time) + pc.dur)} цагт өөр цагтай. Өөр цаг сонгоно уу.`;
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
      if (!can.move(a)) return;
      const se = slotErr(dentistId, a.branchId, a.date, time, a.dur);
      if (se) { say(se + " Цаг зөөгдсөнгүй."); return; }
      const c = clashOf(dentistId, a.date, time, a.dur, id);
      if (c) { say(clashMsg(c) + " Цаг зөөгдсөнгүй."); return; }
      const pc = patientClash(a.patientId, a.date, time, a.dur, id);
      if (pc) { say(`Энэ өвчтөн ${pc.time} цагт өөр цагтай. Цаг зөөгдсөнгүй.`); return; }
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
    pref(id, key, val) { if (!can.contact(id)) return; setS((p) => ({ ...p, patients: p.patients.map((x) => (x.id === id ? { ...x, [key]: val } : x)), audit: [log("Мэдэгдлийн тохиргоо", "patients"), ...p.audit] })); },
    /* Үзлэг тусдаа ID-тай, цагтай холбогдоно (асуулт 15) / A visit has its own ID, linked to the appointment */
    /* Дууссан үзлэгийг дахин нээж засахгүй (эзэмшигч, 12-26) / A finished visit is never reopened or edited */
    startVisit(ap) {
      const ex = s.visits.find((v) => v.apptId === ap.id);
      if (ap.status === "completed" || ex?.status === "signed" || ap.dentistId !== me.id) { say("Энэ үзлэг баталгаажсан тул засварлах боломжгүй."); return; }
      const v = ex || { id: uid("v"), apptId: ap.id, patientId: ap.patientId, dentistId: me.id, branchId: ap.branchId, status: "open", date: TODAY };
      if (!ex) setS((p) => ({ ...p, visits: [...p.visits, v], audit: [log("Үзлэг эхэлсэн", "visits"), ...p.audit] }));
      setVisit({ visitId: v.id, patientId: ap.patientId, apptId: ap.id }); go("visit");
    },
    addRecord(v, f) {
      if (s.visits.some((x) => x.id === v.visitId && x.status === "signed")) return;
      setS((p) => ({ ...p, records: [...p.records, { id: uid("r"), patientId: v.patientId, apptId: v.apptId, dentistId: me.id, branchId: wb, tooth: f.tooth, surfaces: f.surfaces, cond: f.cond, dx: f.dx, note: f.note, status: "draft", date: TODAY }],
        audit: [log("Тэмдэглэл нэмсэн (ноорог)", "medical_records"), ...p.audit] }));
    },
    /* Устгахгүй, идэвхгүй болгоно / Never deleted, deactivated */
    delRecord(id) { setS((p) => ({ ...p, records: p.records.map((r) => (r.id === id && r.status === "draft" && r.dentistId === me.id ? { ...r, status: "removed" } : r)), audit: [log("Ноорог идэвхгүй болгосон", "medical_records"), ...p.audit] })); },
    addPlan(patientId, tooth, serviceId) { if (!can.plan(patientId)) return; setS((p) => ({ ...p, plans: [...p.plans, { id: uid("t"), patientId, tooth, serviceId, status: "planned", by: me.id, date: TODAY }], audit: [log("Төлөвлөгөөнд нэмсэн", "treatment_plan"), ...p.audit] })); },
    delPlan(id) { const t0 = s.plans.find((t) => t.id === id); if (!t0 || !can.plan(t0.patientId)) return; setS((p) => ({ ...p, plans: p.plans.map((t) => (t.id === id && t.status === "planned" ? { ...t, status: "removed" } : t)), audit: [log("Төлөвлөгөөнөөс хассан", "treatment_plan"), ...p.audit] })); },
    signVisit(v, cart) {
      /* Нэг үзлэгт нэг нэхэмжлэх / One invoice per visit */
      if (s.invoices.some((i) => i.visitId === v.visitId) || s.visits.some((x) => x.id === v.visitId && x.status === "signed")) { setVisit(null); return; }
      const inv = { id: uid("i"), patientId: v.patientId, apptId: v.apptId, visitId: v.visitId, branchId: wb, createdBy: me.id, date: TODAY, items: cart.map((c) => ({ serviceId: c.serviceId, price: price(c.serviceId) })), ebarimt: "none" };
      const doneIds = cart.map((c) => c.planId).filter(Boolean);
      setS((p) => ({ ...p,
        records: p.records.map((r) => (r.patientId === v.patientId && r.dentistId === me.id && r.status === "draft" ? { ...r, status: "signed" } : r)),
        plans: p.plans.map((t) => (doneIds.includes(t.id) ? { ...t, status: "done" } : t)),
        appts: p.appts.map((a) => (a.id === v.apptId ? { ...a, status: "completed" } : a)),
        visits: p.visits.map((x) => (x.id === v.visitId ? { ...x, status: "signed" } : x)),
        patients: p.patients.map((x) => (x.id === v.patientId ? { ...x, last: TODAY } : x)),
        invoices: [inv, ...p.invoices], audit: [log("Үзлэг баталгаажуулсан", "medical_records"), log("Нэхэмжлэх үүсгэсэн", "invoices"), ...p.audit] }));
      setVisit(null);
      say(`Үзлэг баталгаажлаа. ${fmt(invTotal(inv))}-ийн нэхэмжлэх кассад очлоо.`);
    },
    orderXray(patientId, tooth, modality) {
      if (!can.orderXray(patientId)) return;
      setS((p) => ({ ...p, xrays: [{ id: uid("x"), patientId, branchId: wb, tooth, modality, status: "ordered", orderedBy: me.id, date: TODAY }, ...p.xrays], audit: [log("Рентген захиалсан", "xray_images"), ...p.audit] }));
      setModal(null); say("Рентгений захиалга рентгенчийн жагсаалтад орлоо.");
    },
    captureXray(id) { setS((p) => ({ ...p, xrays: p.xrays.map((x) => (x.id === id ? { ...x, status: "captured" } : x)), audit: [log("Рентген зураг оруулсан", "xray_images"), ...p.audit] })); say("Зураг хадгалагдлаа. Захиалсан эмчид харагдана."); },
    pay(inv, method, amount) {
      /* И-Баримт төлбөр бүрт тусдаа (6Б) / One e-receipt for each payment */
      const full = paidOf(inv.id) + amount >= invTotal(inv), yid = uid("y");
      setS((p) => ({ ...p, payments: [...p.payments, { id: yid, invoiceId: inv.id, method, amount, status: "confirmed", at: TODAY, by: me.id, ebarimt: "pending" }],
        invoices: p.invoices.map((i) => (i.id === inv.id ? { ...i, ebarimt: "pending" } : i)), audit: [log("Төлбөр бүртгэсэн: " + METHODS[method], "payments"), ...p.audit] }));
      setModal(null);
      say(full ? `${fmt(amount)} төлөгдлөө. И-Баримт илгээж байна.` : `${fmt(amount)} төлөгдлөө. Энэ төлбөрийн И-Баримт илгээж байна. Үлдэгдэл ${fmt(invTotal(inv) - paidOf(inv.id) - amount)}.`);
      setTimeout(() => setS((p) => ({ ...p, payments: p.payments.map((y) => (y.id === yid ? { ...y, ebarimt: "issued" } : y)),
        invoices: p.invoices.map((i) => (i.id === inv.id ? { ...i, ebarimt: "issued" } : i)), audit: [log("И-Баримт олгосон", "payments"), ...p.audit] })), 1600);
    },
    /* Хэзээ ч, төлбөргүй цуцална (14А) / Cancel any time, no fee */
    cancelAppt(id) {
      const a = s.appts.find((x) => x.id === id); if (!a || !can.cancel(a)) return;
      setS((p) => ({ ...p, appts: p.appts.map((x) => (x.id === id ? { ...x, status: "cancelled", cancelledBy: me.id } : x)), audit: [log("Цаг цуцалсан", "appointments"), ...p.audit] }));
      say(`${patient(a.patientId).name}: ${a.date} ${a.time} цаг цуцлагдлаа. Төлбөргүй.`);
    },
    /* Ажилтан: устгахгүй, идэвхгүй болгоно; админ өөрийгөө өөрчлөхгүй / Never deleted; the admin can't change their own account */
    addStaff(f) {
      if (!can.staff || !f.name.trim() || !ROLES[f.role]) return "Нэр, эрхээ оруулна уу.";
      if (f.role !== "sysadmin" && !f.branches.length) return "Дор хаяж нэг салбар сонгоно уу.";
      const u = { id: uid("u"), name: f.name.trim(), role: f.role, title: ROLES[f.role].label, branches: f.branches, active: true };
      const sc = ["dentist", "head_dentist"].includes(f.role) ? f.branches.map((b) => ({ dentistId: u.id, branchId: b, days: [0, 1, 2, 3, 4, 5, 6], start: "09:00", end: "20:00" })) : [];
      setS((p) => ({ ...p, staff: [...p.staff, u], schedules: [...p.schedules, ...sc], audit: [log("Ажилтан нэмсэн", "profiles"), ...p.audit] }));
      say(`${u.name} нэмэгдлээ.`);
      return null;
    },
    setStaffRole(id, r) {
      const u = s.staff.find((x) => x.id === id);
      if (!can.staff || !u || id === me.id || !ROLES[r]) return;
      if (u.role === "sysadmin" && !s.staff.some((x) => x.id !== id && x.role === "sysadmin" && x.active)) { say("Сүүлчийн идэвхтэй админы эрхийг солихгүй."); return; }
      const need = ["dentist", "head_dentist"].includes(r) ? u.branches.filter((b) => !s.schedules.some((x) => x.dentistId === id && x.branchId === b)).map((b) => ({ dentistId: id, branchId: b, days: [0, 1, 2, 3, 4, 5, 6], start: "09:00", end: "20:00" })) : [];
      setS((p) => ({ ...p, staff: p.staff.map((x) => (x.id === id ? { ...x, role: r, title: ROLES[r].label } : x)), schedules: [...p.schedules, ...need], audit: [log("Эрх өөрчилсөн", "profiles"), ...p.audit] }));
      say(`${u.name}: ${ROLES[r].label} боллоо.`);
    },
    setStaffActive(id, active) {
      const u = s.staff.find((x) => x.id === id);
      if (!can.staff || !u || id === me.id) return;
      if (!active && u.role === "sysadmin" && !s.staff.some((x) => x.id !== id && x.role === "sysadmin" && x.active)) { say("Сүүлчийн идэвхтэй админыг идэвхгүй болгохгүй."); return; }
      const ahead = s.appts.filter((a) => a.dentistId === id && a.date >= TODAY && a.status === "confirmed").length;
      setS((p) => ({ ...p, staff: p.staff.map((x) => (x.id === id ? { ...x, active } : x)), audit: [log(active ? "Ажилтныг идэвхжүүлсэн" : "Ажилтныг идэвхгүй болгосон", "profiles"), ...p.audit] }));
      say(active ? `${u.name} дахин идэвхтэй боллоо.` : `${u.name} идэвхгүй боллоо.${ahead ? ` Өмнө өгсөн ${ahead} цагийг өөр эмчид шилжүүлэх хэрэгтэй.` : ""}`);
    },
    setClinicHours(branchId, weekday, open, close) {
      if (!can.hours || open >= close) return;
      setS((p) => ({ ...p, clinicHours: { ...p.clinicHours, [branchId]: { ...p.clinicHours[branchId], [weekday]: [open, close] } }, audit: [log("Эмнэлгийн ажлын цаг өөрчилсөн", "clinic_hours"), ...p.audit] }));
    },
    setSchedule(dentistId, branchId, patch) {
      setS((p) => ({ ...p, schedules: p.schedules.map((x) => (x.dentistId === dentistId && x.branchId === branchId ? { ...x, ...patch } : x)), audit: [log("Эмчийн хуваарь өөрчилсөн", "dentist_schedules"), ...p.audit] }));
    },
    addHoliday(date, name) {
      setS((p) => ({ ...p, holidays: [...p.holidays.filter((h) => h.date !== date), { date, name }], audit: [log("Баярын өдөр нэмсэн", "holidays"), ...p.audit] }));
    },
    delHoliday(date) { setS((p) => ({ ...p, holidays: p.holidays.filter((h) => h.date !== date), audit: [log("Баярын өдөр хассан", "holidays"), ...p.audit] })); },
    /* Засвар: эх тэмдэглэл хэвээр, шинэ мөр зохиогч, огноо, шалтгаантай (өгөгдлийн сангийн amend_record)
       A correction: the original stays; a new row with author, date and reason (the database's amend_record) */
    amendRecord(recordId, dx, note, reason) {
      const o = s.records.find((r) => r.id === recordId);
      if (!o || !can.amend(o) || !dx.trim() || reason.trim().length < 3) return "Онош, засварын шалтгаанаа бичнэ үү.";
      setS((p) => ({ ...p, records: [...p.records, { ...o, id: uid("r"), dentistId: me.id, dx: dx.trim(), note: note.trim(), status: "signed", date: TODAY, amendsId: o.id, reason: reason.trim() }],
        audit: [log("Тэмдэглэлд засвар нэмсэн", "medical_records"), ...p.audit] }));
      say("Засвар нэмэгдлээ. Эх тэмдэглэл өөрчлөгдөөгүй.");
      return null;
    },
    /* Ахлах эмч бусдын тэмдэглэлийг хянана, засахгүй / Head dentist reviews, never edits */
    reviewRecord(recordId, note) {
      setS((p) => ({ ...p, reviews: [...p.reviews, { id: uid("rv"), recordId, by: me.id, note, date: TODAY }], audit: [log("Тэмдэглэл хянасан", "record_reviews"), ...p.audit] }));
      say("Хяналтын тэмдэглэл нэмэгдлээ. Эх тэмдэглэл өөрчлөгдөөгүй.");
    },
    /* Баталгаажуулахаас өмнө ахлах эмчээс зөвлөгөө хүсэх, заавал биш (эзэмшигч, 12-26)
       Optional: ask the head dentist before signing; signing never waits on it */
    askHead(v, note) {
      if (s.visits.some((x) => x.id === v.visitId && x.status === "signed")) return;
      setS((p) => ({ ...p, consults: [...p.consults, { id: uid("c"), visitId: v.visitId, patientId: v.patientId, from: me.id, note, status: "open", at: new Date().toTimeString().slice(0, 5) }], audit: [log("Ахлах эмчээс зөвлөгөө хүссэн", "record_reviews"), ...p.audit] }));
      say("Ахлах эмчид илгээлээ. Хариуг хүлээхгүйгээр баталгаажуулж болно.");
    },
    answerHead(id, answer) {
      setS((p) => ({ ...p, consults: p.consults.map((c) => (c.id === id && c.status === "open" ? { ...c, status: "answered", answer, by: me.id } : c)), audit: [log("Зөвлөгөөнд хариулсан", "record_reviews"), ...p.audit] }));
      say("Хариу эмчид очлоо.");
    },
    setPrice(serviceId, value) {
      setS((p) => ({ ...p, prices: [...p.prices, { serviceId, price: value, from: new Date().toISOString(), by: me.id }], audit: [log("Үнэ өөрчилсөн", "service_prices"), ...p.audit] }));
      say("Шинэ үнэ дараагийн нэхэмжлэхээс эхэлнэ. Өмнөх нэхэмжлэх хэвээр.");
    },
    setRecall(id, months) { setS((p) => ({ ...p, patients: p.patients.map((x) => (x.id === id ? { ...x, recallMonths: months } : x)), audit: [log("Дахин дуудлагын хугацаа", "patient_recall"), ...p.audit] })); },
    /* Онош, харшил нээсэн бүрийг бүртгэнэ / Log every opening of clinical data */
    readClinical(id) { setS((p) => ({ ...p, audit: [log("Онош, харшил уншсан", "patient_clinical"), ...p.audit] })); },
    sms(id, kind) { setS((p) => ({ ...p, sms: [...p.sms, { patientId: id, kind, date: TODAY }], audit: [log("SMS илгээсэн", "sms_log"), ...p.audit] })); say("SMS илгээгдлээ."); },
  };

  const badge = {
    requests: s.requests.filter((r) => inBr(r) && r.status === "new").length,
    billing: s.invoices.filter((i) => inBr(i) && invStatus(i) !== "paid").length,
    visit: s.appts.filter((a) => a.dentistId === me.id && a.date === TODAY && a.status === "arrived").length + (role === "head_dentist" ? s.consults.filter((c) => c.status === "open" && c.from !== me.id).length : 0),
    xray: s.xrays.filter((x) => inBr(x) && x.status === "ordered" && can.xray(x.patientId)).length,
  };
  const ctx = { s, me, role, can, act, price, isDentist, dentists, br, wb, inBr, day, setDay, patient, paidOf, invStatus, setDrawer, setModal, go, openPatient, pid, visit, setVisit, say, myBranches, setPal };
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
                {s.staff.map((u) => <option key={u.id} value={u.id} disabled={!u.active}>{u.name} · {ROLES[u.role].label}{u.active ? "" : " (идэвхгүй)"}</option>)}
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
