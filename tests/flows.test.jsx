/* Гол урсгалууд: цаг, төлбөр, үзлэг. / Main flows: booking, payment, visit. */
import { describe, it, expect } from "vitest";
import { renderApp, loginAs, goTo, screen, fireEvent, within, USERS } from "./helpers.jsx";

const dialog = (name) => screen.getByRole("dialog", { name });
const field = (dlg, label) => within(dlg).getByText(label).closest("label").querySelector("select,input");

describe("цаг захиалга / booking", () => {
  it("эмчийн давхцсан цагийг татгалзана / rejects an overlapping slot for the same dentist", () => {
    renderApp();
    loginAs(USERS.receptionist);
    fireEvent.click(screen.getByRole("button", { name: /Цаг нэмэх/ }));
    const dlg = dialog("Цаг нэмэх");
    fireEvent.change(field(dlg, "Эмч"), { target: { value: USERS.dentistA } });
    fireEvent.change(field(dlg, "Эхлэх цаг"), { target: { value: "09:00" } });
    fireEvent.click(within(dlg).getByRole("button", { name: "Цаг баталгаажуулах" }));
    expect(within(dlg).getByRole("alert").textContent).toMatch(/өөр өвчтөнтэй/);
  });
  it("сул цагт амжилттай / succeeds in a free slot", () => {
    renderApp();
    loginAs(USERS.receptionist);
    fireEvent.click(screen.getByRole("button", { name: /Цаг нэмэх/ }));
    const dlg = dialog("Цаг нэмэх");
    fireEvent.change(field(dlg, "Эмч"), { target: { value: USERS.dentistA } });
    fireEvent.change(field(dlg, "Эхлэх цаг"), { target: { value: "17:00" } });
    fireEvent.click(within(dlg).getByRole("button", { name: "Цаг баталгаажуулах" }));
    expect(screen.queryByRole("dialog", { name: "Цаг нэмэх" })).toBeNull();
    expect(screen.getByRole("status").textContent).toMatch(/цаг баталгаажлаа/);
  });
});

describe("төлбөр / payment", () => {
  function openPay() {
    renderApp();
    loginAs(USERS.receptionist);
    goTo("Касс");
    fireEvent.click(screen.getAllByRole("button", { name: "Төлбөр авах" })[0]);
    const dlg = dialog("Төлбөр авах");
    fireEvent.click(within(dlg).getByRole("button", { name: "Бэлэн мөнгө" }));
    return dlg;
  }
  it("үлдэгдлээс их дүнг хориглоно / blocks an amount above the balance", () => {
    const dlg = openPay();
    fireEvent.change(field(dlg, "Авсан дүн"), { target: { value: "99999999" } });
    expect(within(dlg).getByRole("alert").textContent).toMatch(/Үлдэгдлээс их/);
    expect(within(dlg).getByRole("button", { name: "Төлбөр бүртгэх" }).disabled).toBe(true);
  });
  it("хэсэгчилсэн төлбөр үлдэгдэл үлдээнэ / a partial payment leaves a balance", () => {
    const dlg = openPay();
    fireEvent.change(field(dlg, "Авсан дүн"), { target: { value: "10000" } });
    expect(within(dlg).getByText(/Хэсэгчилсэн төлбөр/)).toBeTruthy();
    fireEvent.click(within(dlg).getByRole("button", { name: "Төлбөр бүртгэх" }));
    expect(screen.getByRole("status").textContent).toMatch(/Үлдэгдэл/);
  });
  it("тэг дүнг хориглоно / blocks a zero amount", () => {
    const dlg = openPay();
    fireEvent.change(field(dlg, "Авсан дүн"), { target: { value: "0" } });
    expect(within(dlg).getByRole("button", { name: "Төлбөр бүртгэх" }).disabled).toBe(true);
  });
});

describe("үзлэг / visit", () => {
  it("баталгаажуулахад нэхэмжлэх кассад очно / signing sends an invoice to billing", () => {
    renderApp();
    loginAs(USERS.dentistA);
    goTo("Үзлэг");
    fireEvent.click(screen.getAllByRole("button", { name: "Үзлэг эхлүүлэх" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Баталгаажуулж, кассад илгээх" }));
    expect(screen.getByRole("status").textContent).toMatch(/нэхэмжлэх кассад очлоо/);
  });
});
