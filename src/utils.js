import { BRANCHES, COND, STAFF, SURF } from "./data.js";
/* Нэрийг одоогийн ажилтны жагсаалтаас / Names come from the current staff list */
let REG = STAFF;
export const useStaffNames = (list) => { REG = list; };

/* ═══════════ ТУСЛАХ ═══════════ */
export const fmt = (n) => n.toLocaleString("en-US") + "₮";

export const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };

export const fromMin = (m) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");

export const age = (dob) => Math.floor((Date.now() - new Date(dob)) / 31557600000);

export const phoneFmt = (p) => p.slice(0, 4) + "-" + p.slice(4);

export const uname = (id) => REG.find((u) => u.id === id)?.name || "";

export const bname = (id) => BRANCHES.find((b) => b.id === id)?.name || "";

export const initials = (n) => n.replace(/\./g, "").split(" ").map((w) => w[0]).slice(0, 2).join("");

export const uid = (p) => p + Math.random().toString(36).slice(2, 8);

export const ROW = 46;
/* Тухайн өдрийн ажлын цагийн 30 минутын нүднүүд / 30-minute slots inside a day's opening hours */
export const slotsFor = ([o, c]) => Array.from({ length: (toMin(c) - toMin(o)) / 30 }, (_, i) => fromMin(toMin(o) + i * 30));
export const hoursOf = (clinicHours, date) => clinicHours[new Date(date + "T00:00:00").getDay()];

/* Нэхэмжлэхийн мөр бүр тухайн үеийн үнийг хадгална / Each invoice line keeps the price at that time */
export const invTotal = (inv) => inv.items.reduce((t, x) => t + x.price, 0);

export const recTitle = (r) => `Шүд ${r.tooth}: ${COND[r.cond].l}${r.surfaces.length ? " (" + r.surfaces.map((x) => SURF[x]).join(", ") + ")" : ""}`;
