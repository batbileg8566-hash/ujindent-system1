# Шаардлага, v1 ноорог / Requirements, v1 draft

> **Төлөв / Status:** НООРОГ, [D-007](../collaboration/DECISIONS.md)-ийн 1-р үе шат. Эзэмшигч 2026-12-23-нд 16 асуултад хариулсан (8-р хэсэг). Эзэмшигч бүх баримтыг батлах хүртэл шийдвэр биш.
> DRAFT, stage 1 of D-007. The owner answered 16 questions on 2026-12-23 (section 8). Not a decision until the owner approves the whole document.
>
> **Эх сурвалж / Sources:** одоогийн прототип (`src/app.jsx`, `checkin.html`), 2026-11-15-ны "Архитектур v2" баримт (repo-д ороогүй). Серверийн багцыг шалгаж чадаагүй, 7-р хэсгийг үз.
> The current prototype and the Nov 15 "Architecture v2" document (not in the repo). The server pack could not be checked; see section 7.
>
> Тэмдэглэгээ / Labels: **Must** v1-д заавал / required in v1 · **Should** хүсэлтэй / wanted · **Later** дараа / later · **❓** эзэмшигч шийднэ / owner decides (section 8).

---

## 1. Хамрах хүрээ / Scope

| Модуль / Module | v1 | Тайлбар / Notes |
|---|---|---|
| Хуваарь, цаг захиалга / Schedule and booking | Must | Олон салбар, эмч бүрийн багана / Multi-branch, one column per dentist |
| Вэб хүсэлт / Website booking requests | Must | Үүлээс татна, ресепшн баталгаажуулна / Pulled from the cloud, receptionist confirms |
| Өвчтөний бүртгэл / Patient records | Must | Бүх салбарт нэг дугаар / One ID across branches |
| Үзлэг, шүдний зураглал (FDI) / Visit and FDI tooth chart | Must | Ноорог → гарын үсэг / Draft → signed |
| Рентген / X-ray | Must | Захиалга → зураг / Order → capture |
| Касс: QPay, бэлэн, POS / Billing: QPay, cash, POS | Must | Хэсэгчилсэн төлбөртэй / Partial payments allowed |
| И-Баримт / E-receipt | Must | Төлбөр бүрт тусдаа баримт / One receipt per payment |
| Таблетын бүртгэл, зөвшөөрөл / Tablet check-in and consent | Must | `checkin.html` |
| Дахин дуудлага, SMS / Recall and SMS | Should | SMS операторын гэрээнээс хамаарна / Depends on SMS contract |
| Тайлан / Reports | Should | |
| Аудитын бүртгэл / Audit log | Must | Өөрчлөлт ба эмзэг мэдээллийн уншилт / Changes and reads of sensitive data |
| Удирдлагын түр хандалт / Manager temporary access | — | Хэрэггүй: удирдлага бүгдийг харна (4В) / Not needed: the manager sees everything |
| SocialPay, Monpay, Storepay | Later | |
| Хуваан төлөлт, олон үзлэгийн төлөвлөгөө / Payment plans, multi-visit plans | Later | |
| Агуулах, маягт хэвлэлт / Inventory, printed forms | Later | |

## 2. Эрх / Roles

| Эрх / Role | Үүрэг / Purpose |
|---|---|
| Ресепшн / Receptionist | Харьяа салбарын цаг, вэб хүсэлт, касс, дахин дуудлага / Own branch: appointments, requests, billing, recall |
| Эмч / Dentist | Өөрийн цаг, үзлэг, рентген захиалга / Own appointments, visits, X-ray orders |
| Рентгенч / Radiologist | Хуваарилагдсан рентгений ажил / Assigned X-ray work |
| Удирдлага / Manager | Бүх салбарын үйл ажиллагаа, санхүү, тайлан / All branches: operations, finance, reports |
| Системийн админ / System admin | Хэрэглэгч, салбар, тохиргоо. Өвчтөний мэдээлэлгүй / Users, branches, settings. No patient data |
| Ахлах эмч / Head dentist | Эмчийн эрх + бүх өвчтөний онош унших, бусад эмчийн тэмдэглэл хянах, үнийн жагсаалт ба эмчийн хуваарь засах, бүх цагийг өөрчлөх, тайлан гаргаж унших / Dentist access plus: read every patient's diagnoses, review other dentists' notes, edit the price list and dentist schedules; change any appointment; produce and read reports |
| Таблет / Tablet (кийоск / kiosk) | Зөвхөн бүртгэлийн маягт бичих, юу ч унших эрхгүй / Writes check-in forms only, reads nothing |

Эзэмшигчийн шийдвэр (2Б): таван эрх дээр **ахлах эмч** нэмнэ. / Owner decision: add a **head dentist** to the five roles.

## 3. Хандалтын хүснэгт / Access table

● бүрэн / full · ◐ хязгаартай / limited · ○ хандахгүй / none. Эрхийг өгөгдлийн сангийн RLS шийднэ, цэс нуух нь зөвхөн тав тух. / Access is enforced by database RLS; hiding menus is only for convenience.

| Өгөгдөл / Data | Админ / Admin | Удирдлага / Manager | Эмч / Dentist | Ахлах эмч / Head dentist | Ресепшн / Receptionist | Рентгенч / Radiologist | Тайлбар / Notes |
|---|:-:|:-:|:-:| :-: |:-:|:-:|---|
| Хэрэглэгч, салбар, тохиргоо / Users, branches, settings | ● | ◐ | ○ | ○ | ○ | ○ | Удирдлага уншина / Manager reads |
| Өвчтөний холбоо барих мэдээлэл / Patient contact details | ○ | ◐ | ◐ | ◐ | ◐ | ◐ | Удирдлага уншина. Рентгенч нэр, төрсөн огноо, утасгүй / Manager reads. Radiologist: name and birth date, no phone. Засах: ресепшн салбартаа, эмч ба ахлах эмч эмчилж буй өвчтөнөө (эзэмшигч, 2026-12-31) / Editing: receptionist in branch, dentist and head dentist for patients they treat |
| Харшил, эрүүл мэндийн асуумж / Allergies, health questionnaire | ○ | ◐ | ◐ | ● | ○ | ◐ | Удирдлага уншина (4В). Эмч: эмчилж буй өвчтөн. Рентгенч уншина (3А) / Manager reads. Dentist: own patients. Radiologist reads |
| Цаг захиалга / Appointments | ○ | ◐ | ◐ | ● | ◐ | ○ | Удирдлага уншина. Эмч өөрийн. Ресепшн харьяа салбар / Manager reads. Dentist own. Receptionist own branch |
| Онош, эмчилгээний тэмдэглэл / Diagnoses, treatment notes | ○ | ◐ | ◐ | ● | ○ | ○ | Удирдлага бүгдийг уншина (4В), уншилт аудитад бичигдэнэ. Эмч цагтай өвчтөнөө уншина, өөрийн ноорогоо засна / Manager reads all, every read is audited. Dentist reads own patients, edits own drafts |
| Рентген зураг / X-ray images | ○ | ◐ | ◐ | ● | ○ | ◐ | Удирдлага уншина (4В). Эмч: эмчилж буй өвчтөн. Рентгенч: хуваарилагдсан / Manager reads. Dentist: own patients. Radiologist: assigned |
| Нэхэмжлэх, төлбөр / Invoices, payments | ○ | ◐ | ◐ | ◐ | ◐ | ○ | Удирдлага уншина, буцаалт хийнэ. Эмч өөрийн үүсгэснийг. Ресепшн харьяа салбар / Manager reads and refunds. Dentist own. Receptionist own branch |
| Вэб хүсэлт / Web requests | ○ | ◐ | ○ | ○ | ◐ | ○ | Ресепшн харьяа салбар / Receptionist own branch |
| Тариф / Price list | ○ | ● | ◐ | ● | ◐ | ○ | Эмч, ресепшн уншина / Dentist and receptionist read |
| Аудит / Audit log | ◐ | ◐ | ○ | ○ | ○ | ○ | Зөвхөн унших, хэн ч засахгүй. Админ зөвхөн хэн, юу, хэзээ (эмнэлзүйн агуулгагүй), удирдлага бүрэн / Read-only, nobody edits. The admin sees who, what and when without clinical content; the manager sees everything |

### 3.1 Үйлдлийн эрх / Actions

Унших эрхээс гадна үйлдэл бүрийг тусад нь хязгаарлана. Устгах үйлдэл байхгүй, идэвхгүй болгоно. / Beyond reading, each action is limited separately. Nothing is deleted; records are deactivated.

| Үйлдэл / Action | Админ / Admin | Удирдлага / Manager | Эмч / Dentist | Ахлах эмч / Head dentist | Ресепшн / Receptionist | Рентгенч / Radiologist |
|---|:-:|:-:|:-:| :-: |:-:|:-:|
| Цаг үүсгэх, зөөх / Create, move appointment | ○ | ○ | ◐ өөрийн / own | ● бүх эмчийн / all | ● харьяа салбар / own branch | ○ |
| Цаг цуцлах / Cancel appointment | ○ | ● | ◐ өөрийн / own | ● бүх эмчийн / all | ● харьяа салбар / own branch | ○ |
| Өвчтөн бүртгэх, засах / Register, edit patient | ○ | ● | ◐ | ◐ | ● | ○ |
| Өвчтөн нэгтгэх, идэвхгүй болгох / Merge, deactivate patient | ○ | ● | ○ | ○ | ○ | ○ |
| Тэмдэглэл бичих, баталгаажуулах / Write, sign notes | ○ | ○ | ◐ өөрийн / own | ◐ өөрийн / own | ○ | ○ |
| Баталгаажсан тэмдэглэлд засвар нэмэх / Amend signed note | ○ | ○ | ◐ өөрийн / own | ◐ өөрийн / own | ○ | ○ |
| Рентген захиалах / Order X-ray | ○ | ○ | ◐ өөрийн өвчтөн / own patients | ◐ өөрийн өвчтөн / own patients | ○ | ○ |
| Рентген зураг оруулах / Upload X-ray | ○ | ○ | ○ | ○ | ○ | ◐ хуваарилагдсан / assigned |
| Төлбөр авах / Take payment | ○ | ○ | ○ | ○ | ● харьяа салбар / own branch | ○ |
| Буцаалт, нэхэмжлэх цуцлах / Refund, cancel invoice | ○ | ● | ○ | ○ | ○ | ○ |
| Тариф засах / Edit price list | ○ | ● | ○ | ● | ○ | ○ |
| Бусад эмчийн тэмдэглэл хянах / Review other dentists' notes | ○ | ○ | ○ | ● | ○ | ○ |
| Эмчийн хуваарь засах / Edit dentist schedules | ○ | ○ | ○ | ● | ○ | ○ |
| Тайлан гаргах, унших / Produce, read reports | ○ | ● | ◐ өөрийн / own | ● | ○ | ○ |
| Өгөгдөл экспортлох / Export data | ○ | ◐ тайлан, аудитад бичигдэнэ / reports, audited | ○ | ◐ тайлан, аудитад бичигдэнэ / reports, audited | ○ | ○ |
| Хэрэглэгч, эрх, салбар засах / Edit users, roles, branches. Нэмэх, эрх солих, идэвхгүй болгох; өөрийгөө биш (2026-12-26) / add, change role, deactivate; never their own account | ● | ○ | ○ | ○ | ○ | ○ |

**Таблет / Tablet:** өгөгдлийн санг шууд уншихгүй. Зөвхөн нэг хязгаарлагдсан үйлчилгээгээр (утсаар таних, маягт илгээх) ажиллана. / The tablet never reads the database directly; it uses one narrow service (identify by phone, submit the form).

**Ахлах эмч / Head dentist:** эмчийн бүх эрх, дээр нь бүх өвчтөний онош, харшил, рентгенийг унших (уншилт аудитад), бусад эмчийн баталгаажсан тэмдэглэлийг хянах (засахгүй, хяналтын тэмдэглэл нэмнэ), үнийн жагсаалт ба эмчийн хуваарь засах, бүх эмчийн цаг үүсгэх, зөөх, цуцлах, тайлан гаргаж унших. Өөрөө эмчлэх тул эмчийн бүх эрхтэй. / All dentist rights (the head dentist also treats patients), plus reading every patient's diagnoses, allergies and X-rays (reads audited), reviewing other dentists' signed notes (adds review remarks, doesn't edit them), editing the price list and dentist schedules, creating, moving and cancelling any dentist's appointments, and producing and reading reports.

**Тест / Test:** хүснэгтийн мөр бүр × эрх бүр = нэг RLS тест (3-р үе шат). "Харах ёсгүй" нүдийг заавал шалгана. / Each row × role is one RLS test (stage 3), including every "must not see" cell.

## 4. Өгөгдлийн загвар / Data model

| Хүснэгт / Table | Гол талбар, хязгаарлалт / Key fields and rules | v1 |
|---|---|---|
| `branches` | code (unique), name, address, is_active. Устгахгүй, идэвхгүй болгоно / Never deleted, deactivated | Must |
| `profiles`, `staff_branches` | 6 эрх (5 + ахлах эмч); ажилтан олон салбартай байж болно / 6 roles (5 plus head dentist); staff can belong to several branches | Must |
| `patients` | patient_no (UJ-0001), РД (сонголттой, байвал unique / optional, unique when given), нэр, утас (unique биш / not unique), төрсөн огноо, merged_into_id | Must |
| `patient_clinical` | Харшил, өвчин, эм (1:1). Холбоо барих мэдээллээс тусад / Allergies, conditions, medicines (1:1), kept apart from contact details | Must |
| `patient_consents` | Зөвшөөрлийн хувилбар, огноо, гарын үсгийн зураг (хаалттай Storage) / Consent version, date, signature image (private storage) | Must |
| `booking_requests` | Төлөв / States: new → contacted → converted, эсвэл / or rejected, duplicate | Must |
| `appointments` | branch_id, patient, dentist, start, duration. Төлөв / States: confirmed → arrived → completed, эсвэл / or cancelled, no_show. Төлөвлөсөн цаг. Үзлэгтэй холбогдож болно / The planned booking; may link to a visit | Must |
| `visits` | **Шийдсэн 2026-12-23:** тусдаа, тогтвортой дугаартай үзлэг. Цагтай холбогдож болно, цаггүй шууд ирсэн өвчтөнд ч үүснэ. Тэмдэглэл, нэхэмжлэх, хийсэн үйлчилгээ үзлэгийн ID-тай холбогдоно / **Decided 2026-12-23:** separate visit records with stable IDs, optionally linked to an appointment, also for walk-ins without one. Notes, invoices and services link to the visit ID | Must |
| `dentist_schedules`, `holidays` | Эмч бүрийн ажлын өдөр, цаг, чөлөө; баярын өдөр / Each dentist's working days, hours and leave; public holidays | Must |
| `chairs` | Хэрэггүй: зөвхөн эмчийн цаг хязгаарлана (13А) / Not needed: only the dentist's time limits bookings | Later |
| `medical_records` | visit_id, шүд (FDI), гадаргуу, онош (ICD-10), draft/signed, signed_at, amends_id | Must |
| `xray_images` | ordered_by, assigned_to, status (ordered → captured → reported) | Must |
| `services` | code (unique), name, price. Удирдлага шинэчилнэ, үнийн түүх хадгалагдана (7А) / The manager updates it; price history is kept | Must |
| `invoices`, `invoice_items` | Нийт дүн, төлсөн дүн, төлөв (unpaid → partial → paid, cancelled), ebarimt_status. visit_id. Нэг үзлэгт нэг нэхэмжлэх (unique). Мөр бүр тухайн үеийн үнийг хадгална / One invoice per visit (unique); each line keeps the price at that time | Must |
| `payments` | И-Баримт төлбөр бүрт (6Б) / e-receipt per payment; method (qpay/cash/pos), amount > 0, status (pending/confirmed/failed/expired/refunded), provider_ref (unique), idempotency_key (unique) | Must |
| `sms_log` | Илгээсэн SMS бүр / Every SMS sent | Should |
| `audit_log` | Хэн, хэзээ, юу, мөрийн бүрэн түлхүүр (row_key), хуучин/шинэ утга. UPDATE, DELETE хориотой / Who, when, what, the row's full key (row_key), old and new value. No UPDATE or DELETE | Must |

## 5. Бизнесийн дүрэм / Business rules

### 5.0 Серверийн хамгаалалт / Server guards (2026-12-31)

Дэлгэц юу ч илгээсэн өгөгдлийн сан өөрөө шалгана. / The database checks these whatever a screen sends.

| Дүрэм / Rule | Тайлбар / Detail |
|---|---|
| Идэвхтэй эрх / Active role | Бүх функц (sign_visit, amend_record, save_patient_clinical) идэвхтэй эмч, эрх, эзэмшлийг шалгана / Every function checks an active dentist, role and ownership |
| Төлбөр / Payments | Ажилтан төлбөрийн төлөв, баталгаажсан цаг, И-Баримтыг тогтоохгүй; онлайн төлбөрийг зөвхөн төлбөрийн үйлчилгээ баталгаажуулна; буцаалт удирдлага / Staff never set a payment's status, confirmation time or e-receipt; only the payment service confirms online payments; refunds are the manager's |
| Цагийн төлөв / Appointment status | confirmed → arrived/completed/cancelled/no_show; цуцалсныг сэргээхэд ажлын цаг, баяр, хуваарь, давхцлыг дахин шалгана; дууссан цаг өөрчлөгдөхгүй, зөвхөн үзлэг баталгаажуулахад дуусна; өнгөрсөн цаг авахгүй / reactivating re-checks hours, holidays, schedule and overlaps; completed is final and set only by signing; no bookings in the past |
| Үзлэгийн холбоос / Visit links | Үзлэг, цаг, салбар, эмч, өвчтөн таарна, өөрчлөгдөхгүй. Үзлэг эхэлсэн цагийг зөөх, өөр эмч, салбарт шилжүүлэх, цуцлахгүй / Visit, appointment, branch, dentist and patient agree and never change. Once a visit starts, its appointment can't be moved, reassigned or cancelled |
| Идэвхгүй эрх / Inactive accounts | Идэвхгүй хэрэглэгчийн эрх NULL бөгөөд бүх шалгалтад татгалзал болно / An inactive account has no role, and every check treats that as refused |
| Баталгаажуулалт / Signing | Үзлэг, тэмдэглэлийг шууд баталгаажсан төлөвтэй үүсгэхгүй; зөвхөн sign_visit / No visit or record is created or set as signed directly; only sign_visit |
| Засвар / Correction | amend_record: эх тэмдэглэл хэвээр, шинэ мөрөнд зохиогч, серверийн цаг, заавал шалтгаан; зохиогч эсвэл ахлах эмч / the original stays; the new row has its author, server time and a required reason; by the author or the head dentist |
| Хяналт / Review | Хяналтын тэмдэглэлийн цаг, зохиогчийг сервер тогтооно, өөрчлөгдөхгүй / The server sets a review remark's time and author; remarks never change |
| Рентген / X-ray | Захиалгын өвчтөн, салбар, үзлэг, шүд, төрөл өөрчлөгдөхгүй; рентгенч зөвхөн зураг авна (ordered → captured → reported) / An order's patient, branch, visit, tooth and type never change; the radiologist only captures |
| Харшил бичих / Writing allergies | save_patient_clinical: эмчилж буй эмч, ахлах эмч, аудиттай / the treating dentist or the head dentist, audited |
| Өвчтөний холбоо барих мэдээлэл / Patient contact details | Эзэмшигчийн шийдвэр (2026-12-31): ресепшн өөрийн салбарын өвчтөн (тэнд цаг, үзлэгтэй эсвэл шинэ бүртгэл), эмч ба ахлах эмч зөвхөн эмчилж буй өвчтөнөө засна. Салбаргүй ресепшн юу ч засахгүй; салбараас гарсан эмч тэнд эмчилсэн өвчтөнийг засахгүй, харин уншина (2026-12-31). Удирдлага засахгүй, зөвхөн нэгтгэж, идэвхгүй болгоно / Owner's decision: a receptionist with no branch edits nothing; a dentist who left a branch can't edit its patients but still reads them. a receptionist edits patients of their branches (an appointment or visit there, or a new record); a dentist or head dentist only patients they treat. The manager doesn't edit, only merges and deactivates |
| Шүдний код / Tooth codes | FDI: байнгын 11–48, сүүн 51–85 / FDI: permanent 11–48, primary 51–85 |

### 5.1 Цаг / Scheduling
1. Нэг эмч нэг цагт хоёр өвчтөнтэй байж болохгүй, **салбар дамнасан ч мөн адил**. Өгөгдлийн сангийн хязгаарлалтаар хамгаална. / A dentist can't have two overlapping appointments, even across branches. Enforced by a database constraint.
2. Цуцалсан, ирээгүй цаг давхцалд тооцогдохгүй. / Cancelled and no-show appointments don't count as overlaps.
3. Эмч зөвхөн бүртгэлтэй салбартаа цаг авна. / A dentist can only be booked at a branch they belong to.
4. Цагийн алхам 30 минут, үргэлжлэх хугацаа үйлчилгээгээр. / 30-minute slots; duration depends on the service.
5. Ажлын цаг: Даваа–Баасан 9:00–18:00, Бямба–Ням 10:00–17:00. Системийн админ өөрчилнө (эзэмшигч, 2026-12-26; 1Б-г орлоно). / Opening hours: Mon–Fri 9:00–18:00, Sat–Sun 10:00–17:00; the system admin can change them (owner, 2026-12-26; replaces 1Б).
   - Салбар тус бүр өөрийн цагтай; админ салбараа сонгож засна. Эмчийн хуваарийн сонголт салбарын цагийг дагана. Өдөр, салбар солиход хүчингүй болсон цаг сонгогдсон хэвээр үлдэхгүй (2026-12-31). / Each branch has its own hours; the admin picks the branch to edit. Dentist schedule options follow the branch hours. Changing the day or branch never keeps a time that no longer fits.
   - Эмчийг идэвхгүй болгоход өмнө өгсөн цаг хуваарьт саарал баганаар үлдэж, өөр эмч рүү чирж шилжүүлнэ; автоматаар цуцлахгүй. Идэвхтэй эмчгүй салбарт цаг өгөхгүй, цонх эвдрэхгүй. / A deactivated dentist's bookings stay on the schedule in a grey column for reassignment, never auto-cancelled. A branch with no active dentist offers no booking, and the dialog stays usable.
6. Цаг зөвхөн эмчийн ажлын хуваарьт, баярын өдрөөс гадуур авагдана. / Appointments only fit inside the dentist's schedule and outside holidays.
7. Хоёр хүн нэгэн зэрэг нэг цагийг авахад нэг нь л амжилттай болно. / If two people book the same slot at once, only one succeeds.
8. Өвчтөн хэзээ ч, торгуульгүй цуцалж болно (14А). / Patients can cancel any time with no fee.
9. Нэг өвчтөн давхцсан хоёр цагтай байж болохгүй (16А), эмчийн давхцлаас тусдаа хязгаарлалт. / One patient can't hold two overlapping appointments; a separate constraint from dentist overlap.
10. "Өнөөдөр" нь серверийн цагаар (Asia/Ulaanbaatar), хөтчийн цагаар биш. / "Today" uses server time (Asia/Ulaanbaatar), not the browser clock.

### 5.2 Вэб хүсэлт / Website requests
1. Вэб хүсэлт нь цаг биш. Ресепшн утсаар холбогдож баталгаажуулсны дараа л цаг болно. / A web request is not an appointment until the receptionist confirms it by phone.
2. Ижил утас, нэр, өдөр, цагтай нээлттэй хүсэлт давхардахгүй. Нэг гэр бүлийн өөр хүмүүс нэг утсаар тусдаа хүсэлт илгээж болно. / No duplicate open request with the same phone, name, day and time; family members sharing a phone can still send separate requests.
3. Хүсэлтийг үүлнээс татсны дараа л "татагдсан" гэж тэмдэглэнэ, давтан татсан ч нэг мөр. / A request is marked synced only after it's saved locally; pulling twice still gives one row.
4. Үүлэнд зөвхөн нэр, утас, хүссэн цаг, салбар. Татагдсанаас 7 хоногийн дараа үүлнээс устна. / The cloud holds only name, phone, requested time and branch, deleted 7 days after sync.

### 5.3 Үзлэг / Visits
1. Эмч тэмдэглэлийг ноорогоор бичиж, үзлэгийн төгсгөлд гарын үсгээр баталгаажуулна. / The dentist writes notes as drafts and signs them at the end of the visit.
2. Баталгаажсан тэмдэглэл өөрчлөгдөхгүй. Засвар нь шинэ мөр (amends_id). / Signed notes can't change; a correction is a new linked row.
   - **Засвар (2026-12-31):** зохиогч эсвэл ахлах эмч баталгаажсан тэмдэглэлд "Засвар нэмэх"-ээр шинэ мөр оруулна: онош, тэмдэглэл, заавал шалтгаан. Эх тэмдэглэл хэвээр, "засвар орсон" гэж харагдана. Удирдлага эмнэлзүйн өөрчлөлт (төлөвлөгөө хасах, рентген захиалах) хийхгүй, зөвхөн уншина. / **Corrections:** the author or the head dentist adds a new row with diagnosis, note and a required reason; the original stays and shows as corrected. The manager only reads clinical data (no plan removal, no X-ray orders).
   - **Зөвлөгөө (2026-12-31):** ахлах эмч зөвлөгөө хүссэн үзлэгийн ноорог тэмдэглэлийг уншина (уншилт аудитад). Баталгаажсаны дараа ирсэн хариу өвчтөний картанд тусдаа харагдана, эх тэмдэглэлийг өөрчлөхгүй. / **Consults:** the head dentist reads the open draft of a consult (read audited). A reply after signing shows separately on the patient card without changing the signed notes.
   - **Эзэмшигчийн зарчим (2026-12-26):** үзлэг дуусч баталгаажсаны дараа тухайн үзлэг, эмчилгээний түүх, төлөвлөгөөний хийгдсэн мөрийг хэн ч засахгүй, дахин нээхгүй. Ахлах эмч зөвхөн хяналтын тэмдэглэл нэмнэ. / Owner principle: once a visit is signed, nobody edits or reopens it, its treatment history or its done plan items. The head dentist only adds review remarks.
   - **Эзэмшигчийн шийдвэр (2026-12-26):** баталгаажуулахаас өмнө эмч ахлах эмчээс зөвлөгөө хүсэж болно. Заавал биш, баталгаажуулалт хариуг хүлээхгүй. / Owner decision: before signing, a dentist may ask the head dentist for advice. Optional; signing never waits for the answer.
3. Үзлэг баталгаажмагц нэхэмжлэх автоматаар үүснэ. Баталгаажуулах товчийг давтан дарсан ч нэг л нэхэмжлэх. / Signing creates the invoice; signing twice still creates one invoice.
4. Шүдний зураглал тухайн өдрийн төлөвөөр түүхэнд хадгалагдана. / The tooth chart keeps its state per visit as history.

### 5.4 Төлбөр / Billing
1. Нэхэмжлэхийн төлөвийг зөвхөн бүртгэгдсэн төлбөрөөс тооцно, гараар солихгүй. / Invoice status is computed only from recorded payments, never set by hand.
2. Үлдэгдлээс их төлбөр авахгүй. Нэг нэхэмжлэхэд нэг л нээлттэй QPay хүсэлт. / No payment above the balance; one open QPay request per invoice.
3. Төлбөр эхэлсэн нэхэмжлэхийн мөрийг өөрчлөхгүй. / Invoice lines are locked once payment starts.
4. Буцаалтыг зөвхөн удирдлага хийнэ. / Only a manager makes refunds.
5. И-Баримт төлбөр бүрт тусдаа гарна (6Б). НӨАТ-ын ангиллыг нягтлан тодорхойлно. / An e-receipt is issued for each payment. The accountant sets the VAT category.
6. И-Баримтын алдаа төлбөрийг буцаахгүй, дахин оролдоно. / An e-receipt failure never reverses the payment; it retries.

### 5.5 Рентген / X-ray
1. Эмч захиалж, рентгенчид хуваарилна. Зураг оруулахад файлын бүрэн бүтэн байдлыг (checksum) шалгана. / A dentist orders, a radiologist is assigned; uploads are checked for integrity (checksum).
2. Файл хаалттай Storage-д, богино хугацааны холбоосоор нээгдэнэ. / Files sit in private storage and open through short-lived links.
3. Эмнэлгийн бүртгэл, рентгенийг хугацаагүй хадгална (15В). / Records and X-rays are kept with no time limit.

### 5.6 Өвчтөн / Patients
1. Бүх салбарт нэг өвчтөн, нэг дугаар. / One patient, one ID across branches.
2. Ижил утас дангаараа автоматаар нэгтгэхгүй. Нэр + төрсөн огноо + утсаар төстэйг санал болгож, удирдлага гараар нэгтгэнэ. / A shared phone alone never merges records; similar records are suggested and a manager merges them.

### 5.7 Таблетын бүртгэл / Tablet check-in
1. 8 оронтой гар утасны дугаараар эхэлнэ. Танигдсан бол нэрийг далдалж харуулна, "Энэ би биш" сонголттой. / Starts with an 8-digit mobile number; a known patient sees a masked name and a "This isn't me" option.
2. 16-аас доош бол эцэг эх, асран хамгаалагч бөглөнө (8А). / Under 16, a parent or guardian fills it in.
3. Харшил, өвчин, эм, жирэмслэлт, мэдээ алдуулалт, мэс засал гэсэн асуумж заавал хариулттай. / Health questions (allergies, conditions, medicines, pregnancy, anaesthesia, surgery) must be answered.
4. Хоёр заавал зөвшөөрөл (өгөгдөл, эмчилгээ) ба гарын үсэг. Зөвшөөрлийн хувилбарыг хадгална. / Two required consents (data, treatment) and a signature; the consent version is stored.
5. Илгээсний дараа ба идэвхгүй үед дэлгэц цэвэрлэгдэнэ. Таблет өмнөх хариултыг уншиж чадахгүй. / The screen clears after submitting and when idle; the tablet can't read earlier answers.

### 5.8 SMS, дахин дуудлага / SMS and recall
1. SMS-д онош, эмчилгээний нэр бичихгүй: огноо, цаг, эмнэлгийн нэр л. / SMS text never names diagnoses or treatments: date, time and clinic name only.
2. Өвчтөн сануулга, дахин дуудлагыг тус тусад нь зөвшөөрнө/цуцална. Цуцалсны дараа илгээхгүй, аль хэдийн дараалалд орсныг ч. / Patients opt in or out of reminders and recall separately; after opting out nothing more is sent, including messages already queued.
3. Дахин дуудлагын хугацааг эмч өвчтөн бүрт тохируулна (9В), нэг өвчтөнд 30 хоногт нэгээс илүүгүй. SMS операторыг хараахан сонгоогүй (10Г). / The dentist sets the recall interval per patient, at most once per 30 days. SMS provider not chosen yet.

## 6. Чанарын шаардлага / Non-functional requirements

| Шаардлага / Requirement | Зорилт / Target |
|---|---|
| Өгөгдлийн байршил / Data location | Эмнэлзүйн өгөгдөл зөвхөн эмнэлгийн сервер дээр / Clinical data only on the clinic server |
| Нөөцлөлт / Backup | Цаг тутам локал, шөнө бүр шифрлэсэн гадаад хуулбар / Hourly local, nightly encrypted offsite |
| Алдагдах өгөгдөл (RPO) / Data loss (RPO) | 1 цаг (сервер эвдрэх), 24 цаг (байр өртөх) / 1 hour (server failure), 24 hours (site loss) |
| Сэргээх хугацаа (RTO) / Recovery time (RTO) | 4 цаг, нөөц машинтай үед / 4 hours with a spare machine |
| Сэргээх туршилт / Restore test | Production-оос өмнө ба сар бүр / Before production and monthly |
| Нэвтрэлт / Login | Админ, удирдлагад хоёр шатлалт нэвтрэлт (MFA) / MFA for admin and manager |
| Интернэт тасрах / Internet outage | Салбар 1 дотоод сүлжээгээр ажиллана, бусад цаасаар / Branch 1 keeps working on the local network; others use paper |
| Төхөөрөмж / Devices | Ресепшний компьютер, эмчийн таблет, утас (380px-ээс) / Reception PC, dentist tablet, phone (from 380px) |
| Хэл / Language | Монгол, ойлгомжтой энгийн үгээр / Mongolian, in plain words |
| Уншилтын аудит / Read audit | Онош, рентген, харшлыг хэн нээснийг бүртгэнэ / Logs who opened diagnoses, X-rays and allergies |
| Эрх цуцлах / Revoking access | Ажилтан гарахад эрх, төхөөрөмж тэр даруй хүчингүй / When staff leave, access and devices are revoked at once |
| Сүлжээ тасарсны дараа / After an outage | Цаасаар бүртгэсэн, дараалалд үлдсэн өгөгдлийг нийцүүлэх журамтай / A procedure to reconcile paper records and queued data |
| Давтан хүсэлт / Repeated requests | Ижил үйлдлийг давтан илгээхэд (сүлжээ тасрах, товч хоёр дарах) үр дүн давхардахгүй / Repeating an action (network retry, double click) never duplicates the result |
| Хүртээмж / Accessibility | Гараар удирдах, хангалттай том товч, өнгөнөөс гадна текстээр төлөв / Keyboard use, large enough buttons, states shown by text not only colour |

## 7. Серверийн багц / Server pack

Өмнө нь бэлдсэн серверийн багц (SQL эрх, синк скрипт, firewall, нөөцлөлт, заавар) **zip хэлбэрээр** өмнөх чатад байгаа, repo-д ороогүй. Би zip нээж чадахгүй тул агуулгыг нь энэ баримттай тулгаж шалгаагүй.
The earlier server pack (access SQL, sync script, firewall, backup, setup guide) exists **as a zip** in an earlier chat and is not in the repo. I can't open zip files, so I haven't checked it against this document.

**Эзэмшигчийн шийдвэр (12В): дараа шийднэ.** / **Owner decision: decide later.**

Санал / Proposal: эзэмшигч zip-ийг задалж, файлуудыг **хувиар** (нийтийн repo биш) өгвөл Claude шалгаад, нууц мэдээлэлгүй хэсгийг (схем, бодлого) цэвэрлэж repo-д оруулах эсэхийг эзэмшигчээр батлуулна.
If the owner unzips it and shares the files **privately** (not in the public repo), Claude will check them and ask the owner before adding any cleaned, secret-free parts (schema, policies) to the repo.

## 8. Эзэмшигчийн шийдвэр / Owner decisions (2026-12-23)

| # | Асуулт / Question | Шийдвэр / Decision |
|---|---|---|
| 1 | Ажлын цаг / Opening hours | ~~Өдөр бүр 9:00–20:00~~ → Да–Ба 9:00–18:00, Бя–Ня 10:00–17:00, админ засна (2026-12-26) / Mon–Fri 9–18, Sat–Sun 10–17, admin-editable |
| 2 | Эрх / Roles | Таван эрх + ахлах эмч (эмчлэх, бүх онош унших, тэмдэглэл хянах, тариф ба хуваарь засах, бүх цагийг өөрчлөх, тайлан) / Five roles plus a head dentist (treats patients, reads all diagnoses, reviews notes, edits prices and schedules, changes any appointment, reports) |
| 3 | Рентгенч харшил харах / Radiologist sees allergies | Тийм / Yes |
| 4 | Удирдлага онош харах / Manager sees diagnoses | Бүгдийг харна, уншилт аудитад / Sees everything; reads are audited |
| 5 | Регистрийн дугаар / National ID | Сонголттой / Optional |
| 6 | И-Баримт / E-receipt | Төлбөр бүрт тусдаа / One per payment |
| 7 | Үнийн жагсаалт / Price list | Прототипийн 14 үйлчилгээ зөв, шинэчлэх боломжтой / The prototype's 14 services are correct and must be updatable |
| 8 | Таблетын насны босго / Tablet age threshold | 16 |
| 9 | Дахин дуудлага / Recall | Эмч өвчтөн бүрт тохируулна / The dentist sets it per patient |
| 10 | SMS оператор / SMS provider | Хараахан шийдээгүй / Not decided yet |
| 11 | Салбарын тоо / Branches | 1. Олон салбарын бүтэц өгөгдлийн санд хэвээр / 1; the database keeps its multi-branch structure |
| 12 | Серверийн багц / Server pack | Дараа шийднэ / Decide later |
| 13 | Суудал, аппарат / Chairs and equipment | Хязгаарлахгүй, зөвхөн эмч / No limit; only the dentist's time |
| 14 | Цуцлах / Cancellation | Хэзээ ч, торгуульгүй / Any time, no fee |
| 15 | Хадгалах хугацаа / Retention | Хугацаагүй / No time limit |
| 16 | Өвчтөний давхцал / Patient overlap | Зөвшөөрөхгүй / Not allowed |
| — | Цаг ба үзлэг / Appointment and visit | Тусдаа бичлэг / Separate records |

### Нээлттэй / Still open
1. **SMS оператор / SMS provider:** гэрээ хийхээс өмнө сонгоно. / To choose before the SMS work.
2. **Серверийн багц / Server pack:** эзэмшигч дараа шийднэ. / The owner decides later.
