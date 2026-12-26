# Мэдэгдэж буй зөрүү / Known gaps

> Прототип ба батлагдсан [шаардлага](REQUIREMENTS.md)-ын зөрүү. Эдгээрийг regression тестээр "зөв" гэж **бэхлэхгүй**. Засварын шалгуур болгон энд тэмдэглэж, `tests/known-gaps.test.js`-д `todo` болгон үлдээнэ. Засагдах бүрт жинхэнэ тест болно.
> Gaps between the prototype and the approved requirements. Regression tests do **not** lock these in as correct. They are fix criteria, kept as `todo` items in `tests/known-gaps.test.js`, each becoming a real test when fixed.
>
> Аюулгүй байдлын нарийвчилсан олдвор энд орохгүй, эзэмшигчид хувиар. / Detailed security findings are not listed here; they go to the owner privately.

> **2026-12-24:** өгөгдлийн сангийн түвшинд 1–13 шийдэгдсэн ([supabase/](../supabase/README.md), `tests/db/`). Дэлгэц сантай холбогдох хүртэл прототипт хэвээр. / Items 1–13 are now handled in the database; the prototype screens keep them until they're connected to it.

> **2026-12-24 (2):** 1–8, 11, 12 дэлгэц дээр засагдсан, `tests/requirements.test.jsx`. 9, 10, 13 өгөгдлийн санд шийдэгдсэн, дэлгэц сантай холбогдоход шалгагдана. 14 нь 4-р, 15 нь 5-р үе шатанд. / Items 1–8, 11 and 12 are fixed in the screens (`tests/requirements.test.jsx`). Items 9, 10 and 13 are handled in the database and get checked once the screens connect to it. Item 14 is stage 4, item 15 stage 5.

> **2026-12-26:** эрхийн хүснэгтийн мөр бүрийг дэлгэцтэй тулгаж нэмэлт шалгав. 9 (хуваарь, баярын өдөр), цаг цуцлах, цаг зөөх эрх, ахлах эмчийн хяналт, 20:00-оос хэтрэх ба өнгөрсөн цагийг засав. 16–18 шинээр бүртгэв. / Checked every row of the access table against the screens. Fixed 9 (schedules, holidays), cancelling, who may move appointments, the head dentist's note review, and bookings that end after 20:00 or start in the past. Added 16–18.

> **2026-12-26 (2):** эзэмшигчийн зарчим: баталгаажсан үзлэг, эмчилгээний түүх засагдахгүй, дахин нээгдэхгүй; баталгаажуулахаас өмнө ахлах эмчээс заавал биш зөвлөгөө авна ([REQUIREMENTS](REQUIREMENTS.md) 5.3). Хоёуланд тест бий. / Owner principle: a signed visit and its treatment history can't be edited or reopened; an optional consult with the head dentist before signing. Both have tests.

> **2026-12-26 (3):** эзэмшигчийн шийдвэрээр ажлын цаг Да–Ба 9–18, Бя–Ня 10–17 боллоо, системийн админ Тохиргоо дээр өөрчилнө. Өгөгдлийн сан (`clinic_hours`) ба дэлгэц хоёуланд тест бий. / Owner decision: opening hours are now Mon–Fri 9–18 and Sat–Sun 10–17, changed by the system admin in Settings. Tested in both the database (`clinic_hours`) and the screens.

> **2026-12-26 (4):** эзэмшигчийн шийдвэрээр системийн админ ажилтан нэмнэ, эрх солино, идэвхгүй болгоно. Устгахгүй, админ өөрийгөө өөрчлөхгүй, сүүлчийн идэвхтэй админ үлдэнэ. Идэвхгүй эмчид цаг өгөхгүй. Сан ба дэлгэцэнд тест бий. / Owner decision: the system admin adds staff, changes roles and deactivates accounts. Never deleted; the admin can't change their own account; the last active admin stays; inactive dentists can't be booked. Tested in the database and the screens.

| # | Одоо / Now | Шаардлага / Required | Үе шат / Stage |
|---|---|---|---|
| 1 | Цаг 9:00–17:30, Ням гарагийг хасдаг / Slots 9:00–17:30, Sundays excluded | Да–Ба 9–18, Бя–Ня 10–17, админ засна (5.1) / Mon–Fri 9–18, Sat–Sun 10–17, admin-editable | 3 |
| 2 | Ахлах эмчийн эрх байхгүй / No head dentist role | Ахлах эмч (2, 3.1) / Head dentist role | 3 |
| 3 | Удирдлага онош, харшил, рентген харахгүй / Manager can't see diagnoses, allergies, X-rays | Удирдлага бүгдийг харна, уншилт аудитад (3) / Manager sees all, reads audited | 3 |
| 4 | Тусдаа үзлэгийн бичлэггүй, нэхэмжлэх цагтай холбогдоно / No separate visit record; invoices link to appointments | `visits` тогтвортой ID-тай (4) / `visits` with stable IDs | 3 |
| 5 | И-Баримт бүрэн төлөгдсөний дараа / E-receipt only after full payment | Төлбөр бүрт тусдаа (5.4) / One per payment | 3 |
| 6 | Тариф кодонд бичигдсэн, засах боломжгүй / Price list hard-coded, not editable | Удирдлага, ахлах эмч засна, үнийн түүхтэй (4, 3.1) / Editable, with price history | 3 |
| 7 | Дахин дуудлага 3/6/12 сарын шүүлтүүр, 6 сарын товч / Recall is a 3/6/12-month filter with a fixed 6-month switch | Эмч өвчтөн бүрт тохируулна (5.8) / Dentist sets it per patient | 3 |
| 8 | Нэг өвчтөний давхцсан цагийг шалгадаггүй / Patient overlap not checked | Зөвшөөрөхгүй (5.1) / Not allowed | 3 |
| 9 | Эмчийн хуваарь, баярын өдөр байхгүй / No dentist schedules or holidays | Хуваарь, баярын өдрөөс гадуур цаг авахгүй (5.1) / No booking outside schedules or on holidays | 3 |
| 10 | "Өнөөдөр" хөтчийн цагаар / "Today" uses the browser clock | Серверийн цаг, Asia/Ulaanbaatar (5.1) / Server time | 3 |
| 11 | Ноорог тэмдэглэл, төлөвлөгөөг устгадаг / Draft notes and plan items are deleted | Устгахгүй, идэвхгүй болгоно (3.1) ❓ ноорогт хамаарах эсэх / No deletes; deactivate ❓ whether drafts count | 3 |
| 12 | Уншилтыг аудитад бичдэггүй / Reads are not audited | Эмзэг мэдээллийн уншилт аудитад (6) / Reads of sensitive data audited | 3 |
| 13 | Эрх зөвхөн дэлгэц дээр шийдэгддэг / Access is enforced only in the screens | Өгөгдлийн сангийн RLS (3) / Database RLS | 3 |
| 14 | Таблетын маягт хадгалагддаггүй, зөвшөөрлийн хувилбаргүй / Tablet form isn't saved, no consent versions | `patient_consents`, нэг хязгаарлагдсан үйлчилгээ (4, 5.7) / Consents table, one narrow service | 4 |
| 16 | Удирдлага нэхэмжлэх цуцлах, буцаалт хийх дэлгэц алга (сан бэлэн) / No screen for the manager to cancel invoices or refund (database ready) | Удирдлага (3.1) / Manager | 3 |
| 17 | Өвчтөн нэгтгэх, идэвхгүй болгох дэлгэц алга (сан бэлэн) / No screen to merge or deactivate patients (database ready) | Удирдлага (3.1) / Manager | 4 |
| 18 | Тайлан экспорт байхгүй / No report export | Аудитад бичигдэнэ (3.1) / Audited | 3 |
| 15 | Утас, таблетын өргөнийг бодит төхөөрөмж дээр шалгаагүй / Phone and tablet layouts not checked on real devices | 380px-ээс, бодит төхөөрөмж (6) / From 380px, real devices | 5 |
