import { afterEach, vi } from "vitest";
/* Тест цагаас хамаарахгүй: Даваа гарагийн 08:00 / Tests don't depend on the clock: a Monday at 08:00 */
vi.useFakeTimers({ toFake: ["Date"] });
vi.setSystemTime(new Date(2027, 0, 4, 8, 0, 0));
import { cleanup } from "@testing-library/react";
afterEach(() => cleanup());
