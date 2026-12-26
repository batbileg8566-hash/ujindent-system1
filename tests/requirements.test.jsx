/* Шаардлагын дагуу засагдсан зөрүү (docs/KNOWN_GAPS.md). / Gaps fixed to match the requirements. */
import { describe, it, expect, vi } from "vitest";
import { renderApp, loginAs, navLabels, goTo, screen, fireEvent, within, USERS } from "./helpers.jsx";

const dialog = (name) => screen.getByRole("dialog", { name });
const field = (dlg, label) => within(dlg).getByText(label).closest("label").querySelector("select,input");
const openBooking = () => { fireEvent.click(screen.getByRole("button", { name: /Цаг нэмэх/ })); return dialog("Цаг нэмэх"); };

describe("1: ажлын цаг Да–Ба 9–18, Бя–Ня 10–17, админ засна (эзэмшигч, 12-26) / opening hours, admin-editable", () => {
  const timeOptions = (dlg) => [...field(dlg, "Эхлэх цаг").options].map((o) => o.value);
  it("Даваа 17:30 хүртэл цаг өгнө, Ням гараг сонгогдоно / Monday slots end at 17:30; Sundays offered", () => {
    renderApp();
    loginAs(USERS.receptionist);
    const dlg = openBooking();
    expect(timeOptions(dlg)[0]).toBe("09:00");
    expect(timeOptions(dlg).at(-1)).toBe("17:30");
    expect([...field(dlg, "Өдөр").options].some((o) => / Ня$/.test(o.textContent))).toBe(true);
    fireEvent.change(field(dlg, "Эмч"), { target: { value: USERS.dentistA } });
    fireEvent.change(field(dlg, "Эхлэх цаг"), { target: { value: "17:30" } });
    fireEvent.click(within(dlg).getByRole("button", { name: "Цаг баталгаажуулах" }));
    expect(screen.getByRole("status").textContent).toMatch(/17:30 цаг баталгаажлаа/);
  });
  it("Бямба гараг 10:00–16:30 / Saturday slots 10:00–16:30", () => {
    renderApp();
    loginAs(USERS.receptionist);
    const dlg = openBooking();
    fireEvent.change(field(dlg, "Өдөр"), { target: { value: "2027-01-09" } });
    expect(timeOptions(dlg)[0]).toBe("10:00");
    expect(timeOptions(dlg).at(-1)).toBe("16:30");
  });
  it("системийн админ ажлын цагийг өөрчилнө, бусад өөрчлөхгүй / the system admin changes hours; no one else can", () => {
    renderApp();
    loginAs(USERS.manager);
    goTo("Тохиргоо");
    expect(screen.queryByRole("heading", { name: "Эмнэлгийн ажлын цаг" })).toBeNull();
    loginAs(USERS.sysadmin);
    goTo("Тохиргоо");
    fireEvent.change(screen.getByLabelText("Хаах цаг: Да"), { target: { value: "20:00" } });
    loginAs(USERS.receptionist);
    const dlg = openBooking();
    expect(timeOptions(dlg).at(-1)).toBe("19:30");
  });
});

describe("2: ахлах эмч / head dentist", () => {
  it("цэс, бүх онош, үнийн жагсаалт / menu, all diagnoses, price list", () => {
    renderApp();
    loginAs(USERS.headDentist);
    expect(navLabels().sort()).toEqual(["Хуваарь", "Үзлэг", "Өвчтөн", "Рентген", "Тайлан", "Тохиргоо"].sort());
    goTo("Өвчтөн");
    fireEvent.click(screen.getByText("Ж. Өвчтөн-1"));
    expect(screen.getAllByText(/Харшил: Пенициллин/).length).toBeGreaterThan(0);
    fireEvent.keyDown(window, { key: "Escape" });
    goTo("Тохиргоо");
    expect(screen.getByRole("heading", { name: "Үнийн жагсаалт" })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Аудитын бүртгэл" })).toBeNull();
  });
  it("бүх эмчид цаг өгнө / books for any dentist", () => {
    renderApp();
    loginAs(USERS.headDentist);
    const dlg = openBooking();
    expect(field(dlg, "Эмч").disabled).toBe(false);
  });
});

describe("3, 12: удирдлага бүгдийг харна, уншилт бүртгэгдэнэ / manager sees all; reads are logged", () => {
  it("харшил харагдаж, аудитад 'уншсан' бичигдэнэ / sees allergies and the read is logged", () => {
    renderApp();
    loginAs(USERS.manager);
    goTo("Өвчтөн");
    fireEvent.click(screen.getByText("Ж. Өвчтөн-1"));
    expect(screen.getAllByText(/Харшил: Пенициллин/).length).toBeGreaterThan(0);
    fireEvent.keyDown(window, { key: "Escape" });
    goTo("Тохиргоо");
    expect(screen.getAllByText("Онош, харшил уншсан").length).toBeGreaterThan(0);
  });
});

describe("5: И-Баримт төлбөр бүрт / one e-receipt per payment", () => {
  it("хэсэгчилсэн төлбөрт ч И-Баримт / a partial payment gets its own receipt", () => {
    renderApp();
    loginAs(USERS.receptionist);
    goTo("Касс");
    fireEvent.click(screen.getAllByRole("button", { name: "Төлбөр авах" })[0]);
    const dlg = dialog("Төлбөр авах");
    fireEvent.click(within(dlg).getByRole("button", { name: "Бэлэн мөнгө" }));
    fireEvent.change(field(dlg, "Авсан дүн"), { target: { value: "10000" } });
    fireEvent.click(within(dlg).getByRole("button", { name: "Төлбөр бүртгэх" }));
    expect(screen.getByRole("status").textContent).toMatch(/Энэ төлбөрийн И-Баримт/);
  });
});

describe("6: үнийн жагсаалт, түүхтэй / editable price list with history", () => {
  it("шинэ үнэ шинэ нэхэмжлэхэд, хуучин нэхэмжлэх хэвээр / new price for new invoices, old invoice unchanged", () => {
    renderApp();
    loginAs(USERS.manager);
    goTo("Тохиргоо");
    fireEvent.change(screen.getByLabelText("Шинэ үнэ: Үзлэг, оношилгоо, зөвлөгөө"), { target: { value: "12000" } });
    fireEvent.click(screen.getAllByRole("button", { name: "Хадгалах" }).find((b) => !b.disabled));
    expect(screen.getByText("12,000₮")).toBeTruthy();
    goTo("Касс");
    expect(screen.getAllByText("230,000₮").length).toBeGreaterThan(0);
    loginAs(USERS.dentistA);
    goTo("Үзлэг");
    fireEvent.click(screen.getAllByRole("button", { name: "Үзлэг эхлүүлэх" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Баталгаажуулж, кассад илгээх" }));
    expect(screen.getByRole("status").textContent).toMatch(/12,000₮-ийн нэхэмжлэх/);
  });
  it("ресепшн үнэ засахгүй / receptionist can't edit prices", () => {
    renderApp();
    loginAs(USERS.receptionist);
    expect(navLabels()).not.toContain("Тохиргоо");
  });
});

describe("7: дахин дуудлагын хугацааг эмч тохируулна / dentist sets the recall interval", () => {
  it("эмчилдэг өвчтөндөө 4 сар болгоно / sets 4 months for own patient", () => {
    renderApp();
    loginAs(USERS.dentistA);
    goTo("Өвчтөн");
    fireEvent.click(screen.getByText("Ж. Өвчтөн-1"));
    fireEvent.change(screen.getByLabelText("Дахин дуудлагын хугацаа (эмч тохируулна)"), { target: { value: "4" } });
    expect(screen.getByText("4 сар тутам")).toBeTruthy();
  });
});

describe("8: нэг өвчтөний давхцсан цаг / patient overlap", () => {
  it("өөр эмчтэй ч давхцуулахгүй / rejects even with another dentist", () => {
    renderApp();
    loginAs(USERS.receptionist);
    const dlg = openBooking();
    fireEvent.change(field(dlg, "Өвчтөн"), { target: { value: "p1" } });
    fireEvent.change(field(dlg, "Эмч"), { target: { value: USERS.dentistB } });
    fireEvent.change(field(dlg, "Эхлэх цаг"), { target: { value: "09:00" } });
    fireEvent.click(within(dlg).getByRole("button", { name: "Цаг баталгаажуулах" }));
    expect(within(dlg).getByRole("alert").textContent).toMatch(/Энэ өвчтөн .* өөр цагтай/);
  });
});

describe("4, 11: үзлэг тусдаа, ноорог устгахгүй / separate visits; drafts are deactivated", () => {
  it("үзлэг бүртгэгдэж, хассан ноорог аудитад үлдэнэ / visit logged; removed draft stays in the audit", () => {
    renderApp();
    loginAs(USERS.dentistA);
    goTo("Үзлэг");
    fireEvent.click(screen.getAllByRole("button", { name: "Үзлэг эхлүүлэх" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Шүд 16" }));
    fireEvent.click(screen.getByRole("button", { name: "Бүрээс" }));
    fireEvent.change(screen.getByPlaceholderText("ICD-10 код, онош"), { target: { value: "K02.1" } });
    fireEvent.click(screen.getByRole("button", { name: "Тэмдэглэл нэмэх" }));
    fireEvent.click(screen.getByRole("button", { name: "Хасах" }));
    expect(screen.queryByRole("button", { name: "Хасах" })).toBeNull();
    loginAs(USERS.manager);
    goTo("Тохиргоо");
    expect(screen.getAllByText("Үзлэг эхэлсэн").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Ноорог идэвхгүй болгосон").length).toBeGreaterThan(0);
  });
});

/* Эрхийн хүснэгтийн мөр бүрийг дэлгэцтэй тулгасан нэмэлт шалгуур (REQUIREMENTS 3.1).
   Extra checks from matching each row of the access table against the screens. */
const book = (o) => {
  const dlg = openBooking();
  if (o.patient) fireEvent.change(field(dlg, "Өвчтөн"), { target: { value: o.patient } });
  if (o.dentist) fireEvent.change(field(dlg, "Эмч"), { target: { value: o.dentist } });
  if (o.day !== undefined) fireEvent.change(field(dlg, "Өдөр"), { target: { value: field(dlg, "Өдөр").options[o.day].value } });
  fireEvent.change(field(dlg, "Эхлэх цаг"), { target: { value: o.time } });
  if (o.dur) fireEvent.change(field(dlg, "Үргэлжлэх"), { target: { value: String(o.dur) } });
  fireEvent.click(within(dlg).getByRole("button", { name: "Цаг баталгаажуулах" }));
  return dlg;
};
const openDrawer = (name) => fireEvent.click(screen.getAllByText(name)[0]);

describe("цаг цуцлах, хэзээ ч төлбөргүй (14А) / cancel any time, no fee", () => {
  it("ресепшн салбарынхаа цагийг цуцална / receptionist cancels in own branch", () => {
    renderApp();
    loginAs(USERS.receptionist);
    openDrawer("Ж. Өвчтөн-4");
    fireEvent.click(screen.getByRole("button", { name: "Цаг цуцлах" }));
    expect(screen.getByRole("status").textContent).toMatch(/цуцлагдлаа\. Төлбөргүй/);
  });
  it("эмч зөвхөн өөрийн цагийг цуцална / a dentist cancels only own appointments", () => {
    renderApp();
    loginAs(USERS.dentistA);
    goTo("Өвчтөн");
    fireEvent.click(screen.getByText("Ж. Өвчтөн-4"));
    expect(screen.getAllByText(/Өнөөдөр 11:00/).length).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: "Цаг цуцлах" })).toBeNull();
    goTo("Өвчтөн");
    fireEvent.click(screen.getByText("Ж. Өвчтөн-6"));
    expect(screen.getByRole("button", { name: "Цаг цуцлах" })).toBeTruthy();
  });
});

describe("цаг зөөх эрх / who can move appointments", () => {
  const draggable = (name) => screen.getAllByText(name)[0].closest("[draggable]")?.getAttribute("draggable");
  it("эмч өөрийн цагийг зөөнө, ахлах эмч бүгдийг / dentist moves own, head dentist moves all", () => {
    renderApp();
    loginAs(USERS.dentistA);
    expect(draggable("Ж. Өвчтөн-6")).toBe("true");
    loginAs(USERS.headDentist);
    expect(draggable("Ж. Өвчтөн-4")).toBe("true");
  });
});

describe("9: хуваарь, баярын өдөр, хаах цаг / schedules, holidays, closing time", () => {
  it("хаах цагаас хэтрэх цагийг татгалзана / rejects an appointment ending after closing", () => {
    renderApp();
    loginAs(USERS.receptionist);
    const dlg = book({ dentist: USERS.dentistA, time: "17:30", dur: 60 });
    expect(within(dlg).getByRole("alert").textContent).toMatch(/ажлын цагаас гадуур\. Энэ өдөр 09:00–18:00/);
  });
  it("өнгөрсөн цагт цаг өгөхгүй / no booking in the past", () => {
    vi.setSystemTime(new Date(2027, 0, 4, 12, 0, 0));
    renderApp();
    loginAs(USERS.receptionist);
    const dlg = book({ dentist: USERS.dentistA, time: "09:30" });
    expect(within(dlg).getByRole("alert").textContent).toMatch(/Өнгөрсөн цагт/);
    vi.setSystemTime(new Date(2027, 0, 4, 8, 0, 0));
  });
  it("ахлах эмч хуваарь, баярын өдөр засна, захиалга түүнийг дагана / head dentist edits schedules; booking follows", () => {
    renderApp();
    loginAs(USERS.headDentist);
    goTo("Тохиргоо");
    fireEvent.change(screen.getByLabelText("Дуусах: А. Эмч, Хан-Уул"), { target: { value: "12:00" } });
    fireEvent.change(screen.getByLabelText("Баярын огноо"), { target: { value: "2027-01-05" } });
    fireEvent.change(screen.getByLabelText("Баярын нэр"), { target: { value: "Жишээ баяр" } });
    fireEvent.click(screen.getByRole("button", { name: "Нэмэх" }));
    loginAs(USERS.receptionist);
    let dlg = book({ dentist: USERS.dentistA, time: "17:00" });
    expect(within(dlg).getByRole("alert").textContent).toMatch(/хуваарьт багтахгүй/);
    fireEvent.click(within(dlg).getByRole("button", { name: "Болих" }));
    dlg = book({ dentist: USERS.dentistA, time: "10:00", day: 1 });
    expect(within(dlg).getByRole("alert").textContent).toMatch(/баярын өдөр/);
  });
  it("удирдлага хуваарь засахгүй / manager can't edit schedules", () => {
    renderApp();
    loginAs(USERS.manager);
    goTo("Тохиргоо");
    expect(screen.queryByRole("heading", { name: "Эмчийн хуваарь" })).toBeNull();
  });
});

describe("ахлах эмч бусдын тэмдэглэлийг хянана, засахгүй / head dentist reviews other dentists' notes", () => {
  it("хяналтын тэмдэглэл нэмэгдэж, эх тэмдэглэл хэвээр / remark added, the note unchanged", () => {
    renderApp();
    loginAs(USERS.headDentist);
    goTo("Өвчтөн");
    fireEvent.click(screen.getByText("Ж. Өвчтөн-1"));
    fireEvent.click(screen.getByRole("tab", { name: "Шүдний зураглал" }));
    fireEvent.change(screen.getAllByLabelText("Хяналтын тэмдэглэл")[0], { target: { value: "Рентгенээр баталгаажуулах" } });
    fireEvent.click(screen.getAllByRole("button", { name: "Хянасан" })[0]);
    expect(screen.getByText(/Хяналт, А\. Ахлах эмч: Рентгенээр баталгаажуулах/)).toBeTruthy();
    expect(screen.getAllByText(/Композит ломбо/).length).toBeGreaterThan(0);
  });
});

describe("баталгаажсан үзлэг, эмчилгээний түүх засагдахгүй (эзэмшигч, 12-26) / a signed visit and its history can't be edited", () => {
  it("баталгаажсаны дараа үзлэг дахин нээгдэхгүй, тэмдэглэлд хасах товч алга / after signing, no reopening and no remove button", () => {
    renderApp();
    loginAs(USERS.dentistA);
    goTo("Үзлэг");
    fireEvent.click(screen.getAllByRole("button", { name: "Үзлэг эхлүүлэх" })[0]);
    const who = screen.getByRole("heading", { level: 1 }).textContent;
    fireEvent.click(screen.getByRole("button", { name: "Шүд 16" }));
    fireEvent.click(screen.getByRole("button", { name: "Бүрээс" }));
    fireEvent.change(screen.getByPlaceholderText("ICD-10 код, онош"), { target: { value: "K02.1" } });
    fireEvent.click(screen.getByRole("button", { name: "Тэмдэглэл нэмэх" }));
    expect(screen.getAllByRole("button", { name: "Хасах" }).length).toBe(1);
    fireEvent.click(screen.getByRole("button", { name: "Баталгаажуулж, кассад илгээх" }));
    goTo("Үзлэг");
    expect(screen.queryByText(who)).toBeNull();
    goTo("Өвчтөн");
    fireEvent.click(screen.getByText(who));
    fireEvent.click(screen.getByRole("tab", { name: "Шүдний зураглал" }));
    expect(screen.getAllByText(/K02\.1/).length).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: "Хасах" })).toBeNull();
  });
});

describe("ахлах эмчээс зөвлөгөө авах, заавал биш (эзэмшигч, 12-26) / optional consult with the head dentist before signing", () => {
  it("эмч асууж, ахлах эмч хариулна; хариугүй ч баталгаажна / dentist asks, head dentist answers; signing never waits", () => {
    renderApp();
    loginAs(USERS.dentistA);
    goTo("Үзлэг");
    fireEvent.click(screen.getAllByRole("button", { name: "Үзлэг эхлүүлэх" })[0]);
    const who = screen.getByRole("heading", { level: 1 }).textContent;
    fireEvent.change(screen.getByLabelText("Ахлах эмчид асуух"), { target: { value: "Сувгийн эмчилгээ хийх үү" } });
    fireEvent.click(screen.getByRole("button", { name: "Илгээх" }));
    expect(screen.getByText(/хариу хүлээж байна/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Баталгаажуулж, кассад илгээх" }).disabled).toBe(false);
    loginAs(USERS.headDentist);
    goTo("Үзлэг");
    fireEvent.change(screen.getByLabelText("Хариу: " + who), { target: { value: "Рентгенээр шалгаад хий" } });
    fireEvent.click(screen.getByRole("button", { name: "Хариулах" }));
    expect(screen.queryByText("Зөвлөгөө хүссэн")).toBeNull();
    loginAs(USERS.dentistA);
    goTo("Үзлэг");
    fireEvent.click(screen.getAllByRole("button", { name: "Үзлэг эхлүүлэх" })[0]);
    expect(screen.getByText(/А\. Ахлах эмч: Рентгенээр шалгаад хий/)).toBeTruthy();
  });
});

describe("ажилтны удирдлага: системийн админ (эзэмшигч, 12-26) / staff management by the system admin", () => {
  const dentistNames = () => { const dlg = openBooking(); const n = [...field(dlg, "Эмч").options].map((o) => o.textContent); fireEvent.click(within(dlg).getByRole("button", { name: "Болих" })); return n; };
  it("эмч нэмэхэд цаг өгөх жагсаалтад орно / a new dentist can be booked", () => {
    renderApp();
    loginAs(USERS.sysadmin);
    goTo("Тохиргоо");
    fireEvent.change(screen.getByLabelText("Шинэ ажилтны нэр"), { target: { value: "Г. Эмч" } });
    fireEvent.click(screen.getByRole("button", { name: "Нэмэх" }));
    expect(screen.getAllByText("Г. Эмч").length).toBeGreaterThan(0);
    loginAs(USERS.receptionist);
    expect(dentistNames()).toContain("Г. Эмч");
  });
  it("эрх солиход, идэвхгүй болгоход эмчийн жагсаалтаас гарна / changing a role or deactivating removes a dentist", () => {
    renderApp();
    loginAs(USERS.sysadmin);
    goTo("Тохиргоо");
    fireEvent.change(screen.getByLabelText("Эрх: Б. Эмч"), { target: { value: "receptionist" } });
    const row = screen.getByLabelText("Эрх: А. Эмч").closest("tr");
    fireEvent.click(within(row).getByRole("button", { name: "Идэвхгүй болгох" }));
    expect(within(row).getByText("Идэвхгүй")).toBeTruthy();
    const login = screen.getByLabelText("Нэвтэрсэн хэрэглэгч (жишээ)");
    expect([...login.options].find((o) => o.value === USERS.dentistA).disabled).toBe(true);
    loginAs(USERS.receptionist);
    const names = dentistNames();
    expect(names).not.toContain("А. Эмч");
    expect(names).not.toContain("Б. Эмч");
  });
  it("админ өөрийгөө өөрчлөхгүй, бусад эрх ажилтан засахгүй / the admin can't change their own account; others can't edit staff", () => {
    renderApp();
    loginAs(USERS.sysadmin);
    goTo("Тохиргоо");
    expect(screen.getByLabelText("Эрх: Б. Эмч")).toBeTruthy();
    expect(screen.queryByLabelText("Эрх: Системийн админ")).toBeNull();
    const own = screen.getAllByRole("row").find((r) => r.querySelector("td b")?.textContent === "Системийн админ");
    expect(within(own).queryByRole("button", { name: "Идэвхгүй болгох" })).toBeNull();
    loginAs(USERS.manager);
    goTo("Тохиргоо");
    expect(screen.queryByLabelText("Шинэ ажилтны нэр")).toBeNull();
    expect(screen.queryByRole("button", { name: "Идэвхгүй болгох" })).toBeNull();
  });
  it("нэргүй бол нэмэхгүй / a name is required", () => {
    renderApp();
    loginAs(USERS.sysadmin);
    goTo("Тохиргоо");
    fireEvent.click(screen.getByRole("button", { name: "Нэмэх" }));
    expect(screen.getByRole("alert").textContent).toMatch(/Нэр/);
  });
});
