/* Эрх бүрийн харах, харах ёсгүй зүйл. Одоогийн прототипийн зан төлөвийг бэхэлнэ.
   What each role sees and must not see, as the prototype behaves today. */
import { describe, it, expect } from "vitest";
import { renderApp, loginAs, navLabels, goTo, screen, fireEvent, USERS } from "./helpers.jsx";

const MENUS = {
  receptionist: ["Хуваарь", "Вэб хүсэлт", "Өвчтөн", "Касс", "Дахин дуудлага"],
  dentistA: ["Хуваарь", "Үзлэг", "Өвчтөн", "Рентген", "Тайлан"],
  radiologist: ["Рентген", "Өвчтөн"],
  manager: ["Хуваарь", "Вэб хүсэлт", "Өвчтөн", "Касс", "Дахин дуудлага", "Тайлан", "Тохиргоо"],
  sysadmin: ["Тохиргоо"],
  headDentist: ["Хуваарь", "Үзлэг", "Өвчтөн", "Рентген", "Тайлан", "Тохиргоо"],
};

describe("цэс эрхээр / menu per role", () => {
  for (const [who, menu] of Object.entries(MENUS)) {
    it(`${who}: зөвхөн өөрийн цэс / only its own menu`, () => {
      renderApp();
      loginAs(USERS[who]);
      expect(navLabels().sort()).toEqual([...menu].sort());
    });
  }
});

describe("системийн админ / system admin", () => {
  it("өвчтөн хайх товч, өвчтөний нэр харагдахгүй / no patient search, no patient names", () => {
    renderApp();
    loginAs(USERS.sysadmin);
    expect(screen.queryByText("Өвчтөн хайх, үйлдэл хийх")).toBeNull();
    expect(screen.queryByText(/Ж\. Өвчтөн-/)).toBeNull();
    expect(screen.getByText(/Өвчтөний мэдээлэл энэ эрхэд харагдахгүй/)).toBeTruthy();
  });
});

describe("рентгенч / radiologist", () => {
  it("өвчтөний жагсаалтад утасны багана байхгүй / no phone column in the patient list", () => {
    renderApp();
    loginAs(USERS.radiologist);
    goTo("Өвчтөн");
    expect(screen.queryByRole("columnheader", { name: "Утас" })).toBeNull();
    expect(screen.queryByText("9900-0001")).toBeNull();
  });
});

describe("ресепшн / receptionist", () => {
  it("өвчтөний самбарт утас харагдана, онош, харшил харагдахгүй / drawer shows phone, hides diagnoses and allergies", () => {
    renderApp();
    loginAs(USERS.receptionist);
    goTo("Өвчтөн");
    fireEvent.click(screen.getByText("Ж. Өвчтөн-1"));
    expect(screen.getAllByText("9900-0001").length).toBeGreaterThan(0);
    expect(screen.queryByText(/Харшил: Пенициллин/)).toBeNull();
    expect(screen.queryByText(/K04\.0 Пульпит/)).toBeNull();
  });
  it("төлбөр авах товчтой / can take payments", () => {
    renderApp();
    loginAs(USERS.receptionist);
    goTo("Касс");
    expect(screen.getAllByRole("button", { name: "Төлбөр авах" }).length).toBeGreaterThan(0);
  });
});

describe("удирдлага / manager", () => {
  it("кассыг харна, төлбөр авах товчгүй / sees billing, cannot take payments", () => {
    renderApp();
    loginAs(USERS.manager);
    goTo("Касс");
    expect(screen.getByRole("heading", { name: "Касс" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Төлбөр авах" })).toBeNull();
  });
});

describe("эмч / dentist", () => {
  it("цаггүй өвчтөний түүх түгжигдэнэ / history of a patient without an appointment is locked", () => {
    renderApp();
    loginAs(USERS.dentistB);
    goTo("Өвчтөн");
    fireEvent.click(screen.getByText("Ж. Өвчтөн-1"));
    expect(screen.getAllByText(/Танд энэ өвчтөнтэй цаг байхгүй/).length).toBeGreaterThan(0);
    expect(screen.queryByText(/K04\.0 Пульпит/)).toBeNull();
  });
  it("өөрийн өвчтөний харшлыг харна / sees allergies of own patient", () => {
    renderApp();
    loginAs(USERS.dentistA);
    goTo("Өвчтөн");
    fireEvent.click(screen.getByText("Ж. Өвчтөн-1"));
    expect(screen.getAllByText(/Харшил: Пенициллин/).length).toBeGreaterThan(0);
  });
});

describe("бүх дэлгэц нээгдэнэ / every screen opens", () => {
  for (const [who, menu] of Object.entries(MENUS)) {
    it(`${who}: цэс бүр алдаагүй / every menu item renders`, () => {
      renderApp();
      loginAs(USERS[who]);
      for (const label of menu) {
        goTo(label);
        expect(screen.getByRole("main")).toBeTruthy();
      }
    });
  }
});
