/* Мэдэгдэж буй зөрүү (docs/KNOWN_GAPS.md). Засагдах хүртэл todo. Засмагц жинхэнэ тест болгоно.
   Known gaps (docs/KNOWN_GAPS.md). They stay todo until fixed, then become real tests.
   1–8, 11, 12 дэлгэц дээр засагдаж tests/requirements.test.jsx-д шилжсэн. / Moved to tests/requirements.test.jsx once fixed in the screens.
   9 мөн дэлгэц дээр засагдсан. 10, 13 өгөгдлийн санд шийдэгдсэн (tests/db/), дэлгэц сантай холбогдоход шалгагдана. / 10 and 13 are handled in the database; checked in the screens once they connect to it. */
import { describe, it } from "vitest";

describe("мэдэгдэж буй зөрүү / known gaps", () => {
  it.todo("10: 'өнөөдөр' серверийн цагаар / 'today' uses server time");
  it.todo("13: эрхийг өгөгдлийн сан (RLS) шийднэ / access enforced by database RLS");
  it.todo("14: таблетын маягт, зөвшөөрлийн хувилбар хадгалагдана / tablet form and consent versions are stored");
  it.todo("16: удирдлага нэхэмжлэх цуцлах, буцаалт хийх (дэлгэц) / manager cancels invoices and refunds, in the screens");
  it.todo("17: удирдлага өвчтөн нэгтгэх, идэвхгүй болгох (дэлгэц) / manager merges and deactivates patients, in the screens");
  it.todo("18: тайлан экспорт, аудитад бичигдэнэ / report export, audited");
  it.todo("15: 380px болон таблетын өргөнд хэвтээ гүйлгээгүй / no horizontal scroll at 380px and tablet widths");
});
