import { BRANCHES, COND, STAFF, SURF } from "./data.js";

/* ═══════════ ТУСЛАХ ═══════════ */
export const fmt = (n) => n.toLocaleString("en-US") + "₮";

export const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };

export const fromMin = (m) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");

export const age = (dob) => Math.floor((Date.now() - new Date(dob)) / 31557600000);

export const phoneFmt = (p) => p.slice(0, 4) + "-" + p.slice(4);

export const uname = (id) => STAFF.find((u) => u.id === id)?.name || "";

export const bname = (id) => BRANCHES.find((b) => b.id === id)?.name || "";

export const initials = (n) => n.replace(/\./g, "").split(" ").map((w) => w[0]).slice(0, 2).join("");

export const uid = (p) => p + Math.random().toString(36).slice(2, 8);

export const ROW = 46, SLOTS = Array.from({ length: 22 }, (_, i) => fromMin(540 + i * 30)); /* 9:00–19:30, өдөр бүр 9–20 (1Б) */

/* Нэхэмжлэхийн мөр бүр тухайн үеийн үнийг хадгална / Each invoice line keeps the price at that time */
export const invTotal = (inv) => inv.items.reduce((t, x) => t + x.price, 0);

export const recTitle = (r) => `Шүд ${r.tooth}: ${COND[r.cond].l}${r.surfaces.length ? " (" + r.surfaces.map((x) => SURF[x]).join(", ") + ")" : ""}`;
