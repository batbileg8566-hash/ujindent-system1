/* Шаардлагын дагуу засагдсан зөрүү (docs/KNOWN_GAPS.md). / Gaps fixed to match the requirements. */
import { describe, it, expect } from "vitest";
import { renderApp, loginAs, navLabels, goTo, screen, fireEvent, within, USERS } from "./helpers.jsx";

const dialog = (name) => screen.getByRole("dialog", { name });
const field = (dlg, label) => within(dlg).getByText(label).closest("label").querySelector("select,input");
const openBooking = () => { fireEvent.click(screen.getByRole("button", { name: /Цаг нэмэх/ })); return dialog("Цаг нэмэх"); };

describe("1: ажлын цаг 9–20, өдөр бүр / hours 9:00–20:00 every day", () => {
  it("19:30-д цаг авна, Ням гараг сонгогдоно / books at 19:30 and offers Sundays", () => {
    renderApp();
    loginAs(USERS.receptionist);
    const dlg = openBooking();
    expect([...field(dlg, "Өдөр").options].some((o) => / Ня$/.test(o.textContent))).toBe(true);
    fireEvent.change(field(dlg, "Эмч"), { target: { value: USERS.dentistA } });
    fireEvent.change(field(dlg, "Эхлэх цаг"), { target: { value: "19:30" } });
    fireEvent.click(within(dlg).getByRole("button", { name: "Цаг баталгаажуулах" }));
    expect(screen.getByRole("status").textContent).toMatch(/19:30 цаг баталгаажлаа/);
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
