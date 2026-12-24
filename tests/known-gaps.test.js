/* Мэдэгдэж буй зөрүү (docs/KNOWN_GAPS.md). Засагдах хүртэл todo. Засмагц жинхэнэ тест болгоно.
   Known gaps (docs/KNOWN_GAPS.md). They stay todo until fixed, then become real tests. */
import { describe, it } from "vitest";

describe("мэдэгдэж буй зөрүү / known gaps", () => {
  it.todo("1: өдөр бүр 9:00–20:00 цаг авна / bookable 9:00–20:00 every day");
  it.todo("2: ахлах эмчийн эрх / head dentist role");
  it.todo("3: удирдлага онош, харшил, рентгенийг харна, уншилт аудитад / manager sees all clinical data, reads audited");
  it.todo("4: тусдаа үзлэгийн бичлэг, нэхэмжлэх үзлэгтэй холбогдоно / separate visit records; invoices link to visits");
  it.todo("5: И-Баримт төлбөр бүрт / one e-receipt per payment");
  it.todo("6: тариф засах, үнийн түүх / editable price list with history");
  it.todo("7: эмч дахин дуудлагын хугацааг өвчтөн бүрт тохируулна / dentist sets recall interval per patient");
  it.todo("8: нэг өвчтөний давхцсан цагийг татгалзана / rejects overlapping appointments for one patient");
  it.todo("9: эмчийн хуваарь, баярын өдрөөс гадуур цаг авахгүй / no booking outside schedules or on holidays");
  it.todo("10: 'өнөөдөр' серверийн цагаар / 'today' uses server time");
  it.todo("11: устгахгүй, идэвхгүй болгоно / no deletes, deactivate instead");
  it.todo("12: эмзэг мэдээллийн уншилтыг аудитад бичнэ / reads of sensitive data are audited");
  it.todo("13: эрхийг өгөгдлийн сан (RLS) шийднэ / access enforced by database RLS");
  it.todo("14: таблетын маягт, зөвшөөрлийн хувилбар хадгалагдана / tablet form and consent versions are stored");
  it.todo("15: 380px болон таблетын өргөнд хэвтээ гүйлгээгүй / no horizontal scroll at 380px and tablet widths");
});
