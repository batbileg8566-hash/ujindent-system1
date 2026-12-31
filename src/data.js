

/* ═══════════ ЖИШЭЭ ӨГӨГДӨЛ (бодит системд Supabase-ээс ирнэ) ═══════════ */
/* Анхааруулга: доорх нэр, утасны дугаар бүгд зохиомол. Бодит өвчтөн, ажилтны мэдээлэл биш. */
export const iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");

export const dayISO = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return iso(d); };

export const TODAY = dayISO(0);

export const WD = ["Ня", "Да", "Мя", "Лх", "Пү", "Ба", "Бя"];

export const dayLabel = (s) => { const d = new Date(s + "T00:00:00"); return s === TODAY ? "Өнөөдөр" : s === dayISO(1) ? "Маргааш" : `${d.getMonth() + 1}/${d.getDate()} ${WD[d.getDay()]}`; };

export const nice = (s) => (s === TODAY ? "Өнөөдөр" : s);

export const BRANCHES = [{ id: "b1", name: "Хан-Уул" }, { id: "b2", name: "Салбар 2 (жишээ)" }];

export const STAFF = [
  { id: "u3", name: "Р. Ресепшн", role: "receptionist", title: "Ресепшн", branches: ["b1"] },
  { id: "u1", name: "А. Эмч", role: "dentist", title: "Ерөнхий шүдний эмч", branches: ["b1", "b2"] },
  { id: "u2", name: "Б. Эмч", role: "dentist", title: "Хүүхдийн шүдний эмч", branches: ["b1"] },
  { id: "u7", name: "А. Ахлах эмч", role: "head_dentist", title: "Ахлах эмч", branches: ["b1", "b2"] },
  { id: "u4", name: "Р. Рентгенч", role: "radiologist", title: "Рентгенч", branches: ["b1"] },
  { id: "u5", name: "У. Удирдлага", role: "manager", title: "Удирдлага", branches: ["b1", "b2"] },
  { id: "u6", name: "Системийн админ", role: "sysadmin", title: "Системийн админ", branches: [] },
];

export const DENTISTS = STAFF.filter((u) => u.role === "dentist" || u.role === "head_dentist");

export const ROLES = {
  receptionist: { label: "Ресепшн", views: ["today", "requests", "patients", "billing", "recall"] },
  dentist: { label: "Эмч", views: ["today", "visit", "patients", "xray", "reports"] },
  head_dentist: { label: "Ахлах эмч", views: ["today", "visit", "patients", "xray", "reports", "settings"] },
  radiologist: { label: "Рентгенч", views: ["xray", "patients"] },
  manager: { label: "Удирдлага", views: ["reports", "today", "requests", "patients", "billing", "recall", "settings"] },
  sysadmin: { label: "Системийн админ", views: ["settings"] },
};

export const VIEWS = {
  today: ["Хуваарь", "cal", 0], requests: ["Вэб хүсэлт", "inbox", 0], visit: ["Үзлэг", "tooth", 0], patients: ["Өвчтөн", "users", 0],
  xray: ["Рентген", "scan", 0], billing: ["Касс", "cash", 1], recall: ["Дахин дуудлага", "bell", 1], reports: ["Тайлан", "chart", 1], settings: ["Тохиргоо", "gear", 1],
};

export const SERVICES = [
  ["s1", "10-01", "Үзлэг, оношилгоо, зөвлөгөө", 10000], ["s2", "10-03", "Өнгөр, чулуу цэвэрлэх + фтор", 85000],
  ["s3", "10-07", "Ломбо, өнгөц цоорол", 50000], ["s4", "10-08", "Ломбо, дунд цоорол", 60000], ["s5", "10-09", "Ломбо, гүн цоорол", 70000],
  ["s6", "20-01", "Сувгийн эмчилгээ (1–2 суваг)", 220000], ["s7", "20-02", "Сувгийн эмчилгээ (3–4 суваг)", 250000],
  ["s8", "10-05", "Мэдээ алдуулалт", 10000], ["s9", "40-01", "Шүд авах", 50000], ["s10", "30-01", "Хүүхэд: үзлэг, зөвлөгөө", 10000],
  ["s11", "30-06", "Хүүхэд: цоорлын эмчилгээ", 45000], ["s12", "10-11", "Шүд цайруулах (Sato)", 250000],
  ["s13", "60-31", "Циркон бүрээс", 850000], ["s14", "60-32", "Металл шаазан бүрээс", 650000],
].map(([id, code, name, price]) => ({ id, code, name, price }));

export const svc = (id) => SERVICES.find((s) => s.id === id);

export const WEB_SVC = { prevent: "Урьдчилан сэргийлэх", filling: "Ломбо", canal: "Сувгийн эмчилгээ", kids: "Хүүхдийн эмчилгээ", extract: "Шүд авалт", ortho: "Гажиг засал", crown: "Бүрээс", cosmetic: "Гоо сайхан" };

export const METHODS = { qpay: "QPay", cash: "Бэлэн мөнгө", pos: "Карт (POS)" };

export const SRC = { website: "Вэбсайт", walk_in: "Шууд ирсэн", phone: "Утас" };

export const AST = { confirmed: ["Баталгаажсан", "peri"], arrived: ["Ирсэн", "gold"], completed: ["Үзлэг дууссан", "ok"], cancelled: ["Цуцалсан", ""], no_show: ["Ирээгүй", "pink"] };
/* Шүдний төлөв: өнгө, анхдагч онош, санал болгох үйлчилгээ */

export const COND = {
  caries: { l: "Цоорол", c: "#C4705C", dx: "K02.1 Дентины цоорол", svc: "s4" },
  filling: { l: "Ломбо", c: "#4F78AB", dx: "Ломбо тавьсан", svc: "s4" },
  rct: { l: "Сувгийн эмчилгээ", c: "#C9A24B", dx: "K04.0 Пульпит", svc: "s6" },
  crown: { l: "Бүрээс", c: "#8C7BB8", dx: "Бүрээс шаардлагатай", svc: "s13", whole: true },
  missing: { l: "Авагдсан", c: "#A6A5AD", dx: "K08.1 Шүд алдалт", svc: "s9", whole: true },
  other: { l: "Бусад", c: "#70707A", dx: "", svc: "", whole: true },
};

export const SURF = { O: "зажлах", B: "хацар тал", L: "хэл тал", M: "урд", D: "хойд" };

export const INIT = {
  patients: [
    { id: "p1", no: "UJ-0001", name: "Ж. Өвчтөн-1", dob: "1989-04-12", phone: "99000001", allergy: "Пенициллин", last: "2026-07-01", sms: true, recall: true, recallMonths: 6 },
    { id: "p2", no: "UJ-0002", name: "Ж. Өвчтөн-2", dob: "1996-11-03", phone: "99000002", allergy: "", last: "2026-06-25", sms: true, recall: false, recallMonths: 6 },
    { id: "p3", no: "UJ-0003", name: "Ж. Өвчтөн-3", dob: "2015-06-21", phone: "99000003", allergy: "", last: "2026-05-14", sms: true, recall: true, recallMonths: 6 },
    { id: "p4", no: "UJ-0004", name: "Ж. Өвчтөн-4", dob: "1978-01-30", phone: "99000004", allergy: "Латекс", last: "2026-06-02", sms: false, recall: false, recallMonths: 6 },
    { id: "p5", no: "UJ-0005", name: "Ж. Өвчтөн-5", dob: "1985-09-17", phone: "99000005", allergy: "", last: "2025-10-05", sms: true, recall: true, recallMonths: 6 },
    { id: "p6", no: "UJ-0006", name: "Ж. Өвчтөн-6", dob: "1992-02-08", phone: "99000006", allergy: "", last: "2025-12-28", sms: true, recall: true, recallMonths: 6 },
    { id: "p7", no: "UJ-0007", name: "Ж. Өвчтөн-7", dob: "2016-03-11", phone: "99000007", allergy: "", last: "2025-11-20", sms: true, recall: true, recallMonths: 6 },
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
    { id: "i1", patientId: "p1", apptId: "a1", branchId: "b1", createdBy: "u1", date: TODAY, items: [{ serviceId: "s1", price: 10000 }, { serviceId: "s6", price: 220000 }], ebarimt: "none", visitId: "v1" },
    { id: "i0", patientId: "p4", apptId: null, branchId: "b1", createdBy: "u2", date: "2026-06-02", items: [{ serviceId: "s2", price: 85000 }], ebarimt: "issued", visitId: "v0" },
  ],
  payments: [{ id: "y0", invoiceId: "i0", method: "qpay", amount: 85000, status: "confirmed", at: "2026-06-02", by: "u3" }],
  visits: [
    { id: "v1", apptId: "a1", patientId: "p1", dentistId: "u1", branchId: "b1", status: "signed", date: TODAY },
    { id: "v0", apptId: null, patientId: "p4", dentistId: "u2", branchId: "b1", status: "signed", date: "2026-06-02" },
  ],
  /* Үнийн түүх: шинэ үнэ = шинэ мөр (7А) / Price history: a new price is a new row */
  /* Эмч бүрийн ажлын хуваарь, баярын өдөр (2Б, 5.1) / Each dentist's schedule and holidays */
  schedules: STAFF.filter((u) => u.role === "dentist" || u.role === "head_dentist").flatMap((u) => u.branches.map((b) => ({ dentistId: u.id, branchId: b, days: [0, 1, 2, 3, 4, 5, 6], start: "09:00", end: "20:00" }))),
  /* Эмнэлгийн ажлын цаг (эзэмшигч, 12-26): Да–Ба 9–18, Бя–Ня 10–17; админ засна. 0 = Ням / Opening hours, 0 = Sunday */
  /* Ажилтан: админ нэмнэ, эрх солино, идэвхгүй болгоно (эзэмшигч, 12-26) / Staff, managed by the system admin */
  staff: STAFF.map((u) => ({ ...u, active: true })),
  /* Салбар тус бүр өөрийн цагтай (өгөгдлийн сангийн clinic_hours-тай адил) / Each branch has its own hours, like clinic_hours */
  clinicHours: Object.fromEntries(BRANCHES.map((b) => [b.id, { 0: ["10:00", "17:00"], 1: ["09:00", "18:00"], 2: ["09:00", "18:00"], 3: ["09:00", "18:00"], 4: ["09:00", "18:00"], 5: ["09:00", "18:00"], 6: ["10:00", "17:00"] }])),
  holidays: [],
  reviews: [],
  consults: [],
  prices: SERVICES.map((x) => ({ serviceId: x.id, price: x.price, from: "2026-01-01", by: null })),
  sms: [{ patientId: "p1", kind: "Цагийн сануулга", date: dayISO(-1) }],
  audit: [],
};
