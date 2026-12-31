/* Хараат бус шалгалтын дэлгэцийн шалгуур: олдвор бүрт нэг тест. / Screen checks from the independent review: one test per finding. */
import { describe, it, expect } from "vitest";
import { renderApp, loginAs, goTo, screen, fireEvent, within, USERS } from "./helpers.jsx";

const dialog = (name) => screen.getByRole("dialog", { name });
const field = (dlg, label) => within(dlg).getByText(label).closest("label").querySelector("select,input");
const openBooking = () => { fireEvent.click(screen.getByRole("button", { name: /Цаг нэмэх/ })); return dialog("Цаг нэмэх"); };
const timeOptions = (dlg) => [...field(dlg, "Эхлэх цаг").options].map((o) => o.value);
const staffRow = (name) => screen.getAllByRole("row").find((r) => r.querySelector("td b")?.textContent === name);
const deactivate = (name) => fireEvent.click(within(staffRow(name)).getByRole("button", { name: "Идэвхгүй болгох" }));
const openPatient = (name) => { goTo("Өвчтөн"); fireEvent.click(screen.getByText(name)); fireEvent.keyDown(window, { key: "Escape" }); };
const startVisitWithDraft = () => {
  goTo("Үзлэг");
  fireEvent.click(screen.getAllByRole("button", { name: "Үзлэг эхлүүлэх" })[0]);
  const who = screen.getByRole("heading", { level: 1 }).textContent;
  fireEvent.click(screen.getByRole("button", { name: "Шүд 16" }));
  fireEvent.click(screen.getByRole("button", { name: "Бүрээс" }));
  fireEvent.change(screen.getByPlaceholderText("ICD-10 код, онош"), { target: { value: "K02.1 Синтетик" } });
  fireEvent.click(screen.getByRole("button", { name: "Тэмдэглэл нэмэх" }));
  fireEvent.change(screen.getByLabelText("Ахлах эмчид асуух"), { target: { value: "Шалгаад өгөөч" } });
  fireEvent.click(screen.getByRole("button", { name: "Илгээх" }));
  return who;
};

describe("ажлын цаг / opening hours", () => {
  it("салбар тус бүр өөрийн цагтай / each branch has its own hours", () => {
    renderApp();
    loginAs(USERS.sysadmin);
    goTo("Тохиргоо");
    fireEvent.change(screen.getByLabelText("Ажлын цагийн салбар"), { target: { value: "b2" } });
    fireEvent.change(screen.getByLabelText("Хаах цаг: Да"), { target: { value: "20:00" } });
    loginAs(USERS.receptionist);                       // зөвхөн Хан-Уул / branch 1 only
    let dlg = openBooking();
    expect(timeOptions(dlg).at(-1)).toBe("17:30");
    fireEvent.click(within(dlg).getByRole("button", { name: "Болих" }));
    loginAs(USERS.headDentist);
    dlg = openBooking();
    fireEvent.change(field(dlg, "Салбар"), { target: { value: "b2" } });
    expect(timeOptions(dlg).at(-1)).toBe("19:30");
  });
  it("өдөр солиход хүчингүй цаг үлдэхгүй / changing the day replaces a time that no longer fits", () => {
    renderApp();
    loginAs(USERS.receptionist);
    const dlg = openBooking();
    fireEvent.change(field(dlg, "Эмч"), { target: { value: USERS.dentistA } });
    fireEvent.change(field(dlg, "Эхлэх цаг"), { target: { value: "17:30" } });
    fireEvent.change(field(dlg, "Өдөр"), { target: { value: "2027-01-09" } });   // Бямба 10–17 / Saturday
    expect(field(dlg, "Эхлэх цаг").value).toBe("10:00");
    fireEvent.click(within(dlg).getByRole("button", { name: "Цаг баталгаажуулах" }));
    expect(screen.getByRole("status").textContent).toMatch(/10:00 цаг баталгаажлаа/);
  });
  it("админ 08:00-д нээвэл ахлах эмчийн хуваарьт 08:00 сонгогдоно / an 08:00 opening reaches the head dentist's schedule options", () => {
    renderApp();
    loginAs(USERS.headDentist);
    goTo("Тохиргоо");
    const opts = () => [...screen.getByLabelText("Эхлэх: А. Эмч, Хан-Уул").options].map((o) => o.value);
    expect(opts()).not.toContain("08:00");
    loginAs(USERS.sysadmin);
    goTo("Тохиргоо");
    fireEvent.change(screen.getByLabelText("Нээх цаг: Да"), { target: { value: "08:00" } });
    loginAs(USERS.headDentist);
    goTo("Тохиргоо");
    expect(opts()[0]).toBe("08:00");
  });
});

describe("эмнэлзүйн урсгал / clinical workflow", () => {
  it("ахлах эмч зөвлөгөө хүссэн үзлэгийн ноорогийг харна / the head dentist sees the open draft of a consult", () => {
    renderApp();
    loginAs(USERS.dentistA);
    startVisitWithDraft();
    loginAs(USERS.headDentist);
    goTo("Үзлэг");
    expect(screen.getByText(/K02\.1 Синтетик/)).toBeTruthy();
    expect(screen.getByText("Ноорог")).toBeTruthy();
  });
  it("баталгаажсаны дараа ирсэн хариу эмчийн картад харагдана / a reply after signing shows on the patient card", () => {
    renderApp();
    loginAs(USERS.dentistA);
    const who = startVisitWithDraft();
    fireEvent.click(screen.getByRole("button", { name: "Баталгаажуулж, кассад илгээх" }));
    loginAs(USERS.headDentist);
    goTo("Үзлэг");
    fireEvent.change(screen.getByLabelText("Хариу: " + who), { target: { value: "Зөв, 6 сарын дараа шалга" } });
    fireEvent.click(screen.getByRole("button", { name: "Хариулах" }));
    loginAs(USERS.dentistA);
    openPatient(who);
    fireEvent.click(screen.getByRole("tab", { name: "Шүдний зураглал" }));
    expect(screen.getByText(/А\. Ахлах эмч: Зөв, 6 сарын дараа шалга/)).toBeTruthy();
    expect(screen.getByText(/Үзлэг баталгаажсан\. Хариу эх тэмдэглэлийг өөрчлөхгүй/)).toBeTruthy();
    expect(screen.getAllByText(/K02\.1 Синтетик/).length).toBe(1);
  });
  it("засвар шинэ мөрөөр, шалтгаантай; эх хэвээр / a correction is a new row with a reason; the original stays", () => {
    renderApp();
    loginAs(USERS.manager);
    openPatient("Ж. Өвчтөн-1");
    fireEvent.click(screen.getByRole("tab", { name: "Шүдний зураглал" }));
    expect(screen.queryByRole("button", { name: "Засвар нэмэх" })).toBeNull();
    loginAs(USERS.dentistA);
    openPatient("Ж. Өвчтөн-1");
    fireEvent.click(screen.getByRole("tab", { name: "Шүдний зураглал" }));
    const before = screen.getAllByText(/K04\.0 Пульпит/).length;
    fireEvent.click(screen.getAllByRole("button", { name: "Засвар нэмэх" })[0]);
    fireEvent.change(screen.getByLabelText("Засварын онош"), { target: { value: "K04.1 Синтетик засвар" } });
    fireEvent.click(screen.getByRole("button", { name: "Засвар хадгалах" }));
    expect(screen.getByRole("alert").textContent).toMatch(/шалтгаан/);
    fireEvent.change(screen.getByLabelText("Засварын шалтгаан"), { target: { value: "Буруу код" } });
    fireEvent.click(screen.getByRole("button", { name: "Засвар хадгалах" }));
    expect(screen.getAllByText(/K04\.0 Пульпит/).length).toBe(before);
    expect(screen.getAllByText(/K04\.1 Синтетик засвар/).length).toBeGreaterThan(0);
    expect(screen.getByText(/Засвар, шалтгаан: Буруу код/)).toBeTruthy();
    expect(screen.getByText(/Энэ тэмдэглэлд засвар орсон/)).toBeTruthy();
  });
});

describe("удирдлага эмнэлзүйн өөрчлөлт хийхгүй / the manager makes no clinical changes", () => {
  it("удирдлага эмчилгээний төлөвлөгөөг хасахгүй, эмч хасна / the manager can't remove a plan item; the treating dentist can", () => {
    renderApp();
    loginAs(USERS.manager);
    openPatient("Ж. Өвчтөн-1");
    fireEvent.click(screen.getByRole("tab", { name: "Шүдний зураглал" }));
    const plan = screen.getByRole("heading", { name: "Эмчилгээний төлөвлөгөө" }).closest(".panel");
    expect(within(plan).queryByRole("button", { name: "Хасах" })).toBeNull();
    loginAs(USERS.dentistA);
    openPatient("Ж. Өвчтөн-1");
    fireEvent.click(screen.getByRole("tab", { name: "Шүдний зураглал" }));
    expect(within(screen.getByRole("heading", { name: "Эмчилгээний төлөвлөгөө" }).closest(".panel")).getByRole("button", { name: "Хасах" })).toBeTruthy();
  });
  it("удирдлагад рентген захиалах товч алга / no X-ray order button for the manager", () => {
    renderApp();
    loginAs(USERS.manager);
    openPatient("Ж. Өвчтөн-1");
    expect(screen.queryByRole("button", { name: "Рентген захиалах" })).toBeNull();
    loginAs(USERS.headDentist);
    openPatient("Ж. Өвчтөн-1");
    expect(screen.getByRole("button", { name: "Рентген захиалах" })).toBeTruthy();
  });
});

describe("хайлт / search", () => {
  it("Ctrl+K алдаагүй ажиллана; рентгенч утсаар хайхгүй / Ctrl+K works; the radiologist can't search by phone", () => {
    renderApp();
    loginAs(USERS.receptionist);
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    const pal = dialog("Хайх, үйлдэл хийх");
    expect(within(pal).getByText("Очих")).toBeTruthy();
    fireEvent.change(within(pal).getByLabelText("Хайх"), { target: { value: "99000003" } });
    expect(within(pal).getByText("Ж. Өвчтөн-3")).toBeTruthy();
    fireEvent.keyDown(window, { key: "Escape" });
    loginAs(USERS.radiologist);
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    const pal2 = dialog("Хайх, үйлдэл хийх");
    fireEvent.change(within(pal2).getByLabelText("Хайх"), { target: { value: "99000003" } });
    expect(within(pal2).queryByText("Ж. Өвчтөн-3")).toBeNull();
    fireEvent.change(within(pal2).getByLabelText("Хайх"), { target: { value: "UJ-0003" } });
    expect(within(pal2).getByText("Ж. Өвчтөн-3")).toBeTruthy();
    expect(within(pal2).queryByText(/9900-0003/)).toBeNull();
  });
});

describe("идэвхгүй эмч / inactive dentists", () => {
  it("бүх эмч идэвхгүй бол цаг нэмэх цонх эвдрэхгүй, цаг үүсэхгүй / with no active dentist the booking dialog stays usable and books nothing", () => {
    renderApp();
    loginAs(USERS.sysadmin);
    goTo("Тохиргоо");
    for (const n of ["А. Эмч", "Б. Эмч", "А. Ахлах эмч"]) deactivate(n);
    loginAs(USERS.receptionist);
    const dlg = openBooking();
    expect(within(dlg).getByRole("alert").textContent).toMatch(/идэвхтэй эмч алга/);
    expect(within(dlg).getByRole("button", { name: "Цаг баталгаажуулах" }).disabled).toBe(true);
  });
  it("идэвхгүй болсон эмчийн цаг хуваарьт үлдэнэ, цуцлагдахгүй / a deactivated dentist's booking stays on the schedule, not cancelled", () => {
    renderApp();
    loginAs(USERS.sysadmin);
    goTo("Тохиргоо");
    deactivate("А. Эмч");
    loginAs(USERS.receptionist);
    goTo("Хуваарь");
    expect(screen.getByText(/Идэвхгүй\. Цагийг өөр эмч рүү чирж шилжүүлнэ/)).toBeTruthy();
    const ap = screen.getByText("Ж. Өвчтөн-6").closest("button");
    expect(ap.className).toMatch(/confirmed/);
    expect(screen.queryByRole("button", { name: "А. Эмч, 15:00 цаг нэмэх" })).toBeNull();
  });
});

describe("үзлэг эхэлсэн цаг / an appointment with a started visit", () => {
  it("үзлэг эхэлсний дараа цагийг цуцлах товч алга / no cancel button once the visit has started", () => {
    renderApp();
    loginAs(USERS.receptionist);
    openPatient("Ж. Өвчтөн-6");
    expect(screen.getByRole("button", { name: "Цаг цуцлах" })).toBeTruthy();
    loginAs(USERS.dentistA);
    goTo("Үзлэг");
    const row = screen.getByText("Ж. Өвчтөн-6").closest(".item");
    fireEvent.click(within(row).getByRole("button", { name: "Үзлэг эхлүүлэх" }));
    loginAs(USERS.receptionist);
    openPatient("Ж. Өвчтөн-6");
    expect(screen.queryByRole("button", { name: "Цаг цуцлах" })).toBeNull();
  });
});

describe("холбоо барих мэдээлэл (эзэмшигч, 12-31) / contact details", () => {
  it("удирдлага мэдэгдлийн зөвшөөрлийг өөрчлөхгүй, ресепшн өөрчилнө / the manager can't change message consent; the receptionist can", () => {
    renderApp();
    loginAs(USERS.manager);
    openPatient("Ж. Өвчтөн-1");
    fireEvent.click(screen.getByRole("tab", { name: "Мэдэгдэл" }));
    const sw = () => screen.getByRole("switch", { name: "Цагийн сануулга" });
    expect(sw().disabled).toBe(true);
    fireEvent.click(sw());
    expect(sw().getAttribute("aria-checked")).toBe("true");
    loginAs(USERS.receptionist);
    openPatient("Ж. Өвчтөн-1");
    fireEvent.click(screen.getByRole("tab", { name: "Мэдэгдэл" }));
    expect(sw().disabled).toBe(false);
    fireEvent.click(sw());
    expect(sw().getAttribute("aria-checked")).toBe("false");
  });
});
