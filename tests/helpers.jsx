import React from "react";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { App } from "../src/app.jsx";

/* Жишээ хэрэглэгчид (src/app.jsx, STAFF) / Sample users */
export const USERS = { receptionist: "u3", dentistA: "u1", dentistB: "u2", radiologist: "u4", manager: "u5", sysadmin: "u6", headDentist: "u7" };

export function renderApp() {
  return render(<App />);
}
export function loginAs(userId) {
  fireEvent.change(screen.getByLabelText("Нэвтэрсэн хэрэглэгч (жишээ)"), { target: { value: userId } });
}
export function navLabels() {
  const nav = screen.getByRole("navigation", { name: "Үндсэн цэс" });
  return within(nav).getAllByRole("button").map((b) => b.querySelector(".l")?.textContent).filter(Boolean);
}
export function goTo(label) {
  const nav = screen.getByRole("navigation", { name: "Үндсэн цэс" });
  const btn = within(nav).getAllByRole("button").find((b) => b.querySelector(".l")?.textContent === label);
  if (!btn) throw new Error("Цэс олдсонгүй / menu not found: " + label);
  fireEvent.click(btn);
}
export { screen, fireEvent, within };
