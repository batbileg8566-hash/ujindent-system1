# Шаардлага, v1 ноорог / Requirements, v1 draft

> **Төлөв / Status:** НООРОГ. Эзэмшигч батлах хүртэл шийдвэр биш. [D-007](../collaboration/DECISIONS.md)-ийн 1-р үе шат.
> DRAFT. Not a decision until the owner approves it. Stage 1 of D-007.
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
| И-Баримт / E-receipt | Must | Бүрэн төлөгдсөний дараа / After full payment ❓ |
| Таблетын бүртгэл, зөвшөөрөл / Tablet check-in and consent | Must | `checkin.html` |
| Дахин дуудлага, SMS / Recall and SMS | Should | SMS операторын гэрээнээс хамаарна / Depends on SMS contract |
| Тайлан / Reports | Should | |
| Аудитын бүртгэл / Audit log | Must (өөрчлөлт / changes), Should (уншилт / reads) | |
| Удирдлагын түр хандалт / Manager temporary access | Should | ❓ |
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
| Таблет / Tablet (кийоск / kiosk) | Зөвхөн бүртгэлийн маягт бичих, юу ч унших эрхгүй / Writes check-in forms only, reads nothing |

❓ Ахлах эмч, туслах сувилагч, нягтлан гэх мэт нэмэлт эрх хэрэгтэй юу? / Are extra roles needed, such as head dentist, dental assistant or accountant?

## 3. Хандалтын хүснэгт / Access table

● бүрэн / full · ◐ хязгаартай / limited · ○ хандахгүй / none. Эрхийг өгөгдлийн сангийн RLS шийднэ, цэс нуух нь зөвхөн тав тух. / Access is enforced by database RLS; hiding menus is only for convenience.

| Өгөгдөл / Data | Админ / Admin | Удирдлага / Manager | Эмч / Dentist | Ресепшн / Receptionist | Рентгенч / Radiologist | Тайлбар / Notes |
|---|:-:|:-:|:-:|:-:|:-:|---|
| Хэрэглэгч, салбар, тохиргоо / Users, branches, settings | ● | ◐ | ○ | ○ | ○ | Удирдлага уншина / Manager reads |
| Өвчтөний холбоо барих мэдээлэл / Patient contact details | ○ | ◐ | ● | ● | ◐ | Удирдлага уншина. Рентгенч нэр, төрсөн огноо, утасгүй / Manager reads. Radiologist: name and birth date, no phone |
| Харшил, эрүүл мэндийн асуумж / Allergies, health questionnaire | ○ | ○ | ◐ | ○ | ◐ | Эмч: эмчилж буй өвчтөн. Рентгенч: унших ❓ / Dentist: own patients. Radiologist: read ❓ |
| Цаг захиалга / Appointments | ○ | ◐ | ◐ | ◐ | ○ | Удирдлага уншина. Эмч өөрийн. Ресепшн харьяа салбар / Manager reads. Dentist own. Receptionist own branch |
| Онош, эмчилгээний тэмдэглэл / Diagnoses, treatment notes | ○ | ◐ | ◐ | ○ | ○ | Удирдлага зөвхөн түр зөвшөөрлөөр ❓. Эмч цагтай өвчтөнөө уншина, өөрийн ноорогоо засна / Manager only with temporary access ❓. Dentist reads own patients, edits own drafts |
| Рентген зураг / X-ray images | ○ | ○ | ◐ | ○ | ◐ | Эмч: эмчилж буй өвчтөн. Рентгенч: хуваарилагдсан / Dentist: own patients. Radiologist: assigned |
| Нэхэмжлэх, төлбөр / Invoices, payments | ○ | ◐ | ◐ | ◐ | ○ | Удирдлага уншина, буцаалт хийнэ. Эмч өөрийн үүсгэснийг. Ресепшн харьяа салбар / Manager reads and refunds. Dentist own. Receptionist own branch |
| Вэб хүсэлт / Web requests | ○ | ◐ | ○ | ◐ | ○ | Ресепшн харьяа салбар / Receptionist own branch |
| Тариф / Price list | ○ | ● | ◐ | ◐ | ○ | Эмч, ресепшн уншина / Dentist and receptionist read |
| Аудит / Audit log | ◐ | ◐ | ○ | ○ | ○ | Зөвхөн унших, хэн ч засахгүй / Read-only, nobody edits |

**Тест / Test:** хүснэгтийн мөр бүр × эрх бүр = нэг RLS тест (3-р үе шат). "Харах ёсгүй" нүдийг заавал шалгана. / Each row × role is one RLS test (stage 3), including every "must not see" cell.

## 4. Өгөгдлийн загвар / Data model

| Хүснэгт / Table | Гол талбар, хязгаарлалт / Key fields and rules | v1 |
|---|---|---|
| `branches` | code (unique), name, address, is_active. Устгахгүй, идэвхгүй болгоно / Never deleted, deactivated | Must |
| `profiles`, `staff_branches` | 5 эрх; ажилтан олон салбартай байж болно / 5 roles; staff can belong to several branches | Must |
| `patients` | patient_no (UJ-0001), РД (unique) ❓, нэр, утас (unique биш / not unique), төрсөн огноо, merged_into_id | Must |
| `patient_clinical` | Харшил, өвчин, эм (1:1). Холбоо барих мэдээллээс тусад / Allergies, conditions, medicines (1:1), kept apart from contact details | Must |
| `patient_consents` | Зөвшөөрлийн хувилбар, огноо, гарын үсгийн зураг (хаалттай Storage) / Consent version, date, signature image (private storage) | Must |
| `booking_requests` | Төлөв / States: new → contacted → converted, эсвэл / or rejected, duplicate | Must |
| `appointments` | branch_id, patient, dentist, start, duration. Төлөв / States: confirmed → arrived → completed, эсвэл / or cancelled, no_show | Must |
| `medical_records` | Шүд (FDI), гадаргуу, онош (ICD-10), draft/signed, signed_at, amends_id | Must |
| `xray_images` | ordered_by, assigned_to, status (ordered → captured → reported) | Must |
| `services` | code (unique), name, price | Must |
| `invoices`, `invoice_items` | Нийт дүн, төлсөн дүн, төлөв (unpaid → partial → paid, cancelled), ebarimt_status | Must |
| `payments` | method (qpay/cash/pos), amount > 0, status (pending/confirmed/failed/expired/refunded), provider_ref (unique), idempotency_key (unique) | Must |
| `sms_log` | Илгээсэн SMS бүр / Every SMS sent | Should |
| `audit_log` | Хэн, хэзээ, юу, хуучин/шинэ утга. UPDATE, DELETE хориотой / Who, when, what, old and new value. No UPDATE or DELETE | Must |
| `access_grants` | Удирдлагын түр хандалт: шалтгаан, хугацаа заавал / Manager temporary access: reason and expiry required | Should ❓ |

## 5. Бизнесийн дүрэм / Business rules

### 5.1 Цаг / Scheduling
1. Нэг эмч нэг цагт хоёр өвчтөнтэй байж болохгүй, **салбар дамнасан ч мөн адил**. Өгөгдлийн сангийн хязгаарлалтаар хамгаална. / A dentist can't have two overlapping appointments, even across branches. Enforced by a database constraint.
2. Цуцалсан, ирээгүй цаг давхцалд тооцогдохгүй. / Cancelled and no-show appointments don't count as overlaps.
3. Эмч зөвхөн бүртгэлтэй салбартаа цаг авна. / A dentist can only be booked at a branch they belong to.
4. Цагийн алхам 30 минут, үргэлжлэх хугацаа үйлчилгээгээр. / 30-minute slots; duration depends on the service.
5. Ажлын цаг ❓. Прототип: Да–Ба 9:00–18:00, Бя 10:00–16:00, Ням амарна. Google дээр өдөр бүр 9:00–20:00 гэсэн байна. / Opening hours ❓. Prototype: Mon–Fri 9–18, Sat 10–16, Sun closed. Google shows 9–20 daily.
6. "Өнөөдөр" нь серверийн цагаар (Asia/Ulaanbaatar), хөтчийн цагаар биш. / "Today" uses server time (Asia/Ulaanbaatar), not the browser clock.

### 5.2 Вэб хүсэлт / Website requests
1. Вэб хүсэлт нь цаг биш. Ресепшн утсаар холбогдож баталгаажуулсны дараа л цаг болно. / A web request is not an appointment until the receptionist confirms it by phone.
2. Ижил утас, өдөр, цагтай нээлттэй хүсэлт давхардахгүй. / No duplicate open request with the same phone, day and time.
3. Үүлэнд зөвхөн нэр, утас, хүссэн цаг, салбар. Татагдсанаас 7 хоногийн дараа үүлнээс устна. / The cloud holds only name, phone, requested time and branch, deleted 7 days after sync.

### 5.3 Үзлэг / Visits
1. Эмч тэмдэглэлийг ноорогоор бичиж, үзлэгийн төгсгөлд гарын үсгээр баталгаажуулна. / The dentist writes notes as drafts and signs them at the end of the visit.
2. Баталгаажсан тэмдэглэл өөрчлөгдөхгүй. Засвар нь шинэ мөр (amends_id). / Signed notes can't change; a correction is a new linked row.
3. Үзлэг баталгаажмагц нэхэмжлэх автоматаар үүснэ. / Signing the visit creates the invoice.

### 5.4 Төлбөр / Billing
1. Нэхэмжлэхийн төлөвийг зөвхөн бүртгэгдсэн төлбөрөөс тооцно, гараар солихгүй. / Invoice status is computed only from recorded payments, never set by hand.
2. Үлдэгдлээс их төлбөр авахгүй. Нэг нэхэмжлэхэд нэг л нээлттэй QPay хүсэлт. / No payment above the balance; one open QPay request per invoice.
3. Төлбөр эхэлсэн нэхэмжлэхийн мөрийг өөрчлөхгүй. / Invoice lines are locked once payment starts.
4. Буцаалтыг зөвхөн удирдлага хийнэ. / Only a manager makes refunds.
5. И-Баримт: хэсэгчилсэн төлбөрт хэзээ гаргах, шүдний үйлчилгээний НӨАТ-ын ангилал ❓ (нягтлантай). / E-receipt timing for partial payments and VAT category ❓ (with the accountant).
6. И-Баримтын алдаа төлбөрийг буцаахгүй, дахин оролдоно. / An e-receipt failure never reverses the payment; it retries.

### 5.5 Өвчтөн / Patients
1. Бүх салбарт нэг өвчтөн, нэг дугаар. / One patient, one ID across branches.
2. Ижил утас дангаараа автоматаар нэгтгэхгүй. Нэр + төрсөн огноо + утсаар төстэйг санал болгож, удирдлага гараар нэгтгэнэ. / A shared phone alone never merges records; similar records are suggested and a manager merges them.

### 5.6 Таблетын бүртгэл / Tablet check-in
1. 8 оронтой гар утасны дугаараар эхэлнэ. Танигдсан бол нэрийг далдалж харуулна, "Энэ би биш" сонголттой. / Starts with an 8-digit mobile number; a known patient sees a masked name and a "This isn't me" option.
2. 16-аас доош бол эцэг эх, асран хамгаалагч бөглөнө ❓. / Under 16, a parent or guardian fills it in ❓.
3. Харшил, өвчин, эм, жирэмслэлт, мэдээ алдуулалт, мэс засал гэсэн асуумж заавал хариулттай. / Health questions (allergies, conditions, medicines, pregnancy, anaesthesia, surgery) must be answered.
4. Хоёр заавал зөвшөөрөл (өгөгдөл, эмчилгээ) ба гарын үсэг. Зөвшөөрлийн хувилбарыг хадгална. / Two required consents (data, treatment) and a signature; the consent version is stored.
5. Илгээсний дараа ба идэвхгүй үед дэлгэц цэвэрлэгдэнэ. Таблет өмнөх хариултыг уншиж чадахгүй. / The screen clears after submitting and when idle; the tablet can't read earlier answers.

### 5.7 SMS, дахин дуудлага / SMS and recall
1. SMS-д онош, эмчилгээний нэр бичихгүй: огноо, цаг, эмнэлгийн нэр л. / SMS text never names diagnoses or treatments: date, time and clinic name only.
2. Өвчтөн сануулга, дахин дуудлагыг тус тусад нь зөвшөөрнө/цуцална. / Patients opt in or out of reminders and recall separately.
3. Дахин дуудлага: 6 сар тутам нэг ❓, нэг өвчтөнд 30 хоногт нэгээс илүүгүй. / Recall every 6 months ❓, at most once per 30 days per patient.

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
| Хэл / Language | Монгол / Mongolian |

## 7. Серверийн багц / Server pack

Өмнө нь бэлдсэн серверийн багц (SQL эрх, синк скрипт, firewall, нөөцлөлт, заавар) **zip хэлбэрээр** өмнөх чатад байгаа, repo-д ороогүй. Би zip нээж чадахгүй тул агуулгыг нь энэ баримттай тулгаж шалгаагүй.
The earlier server pack (access SQL, sync script, firewall, backup, setup guide) exists **as a zip** in an earlier chat and is not in the repo. I can't open zip files, so I haven't checked it against this document.

Санал / Proposal: эзэмшигч zip-ийг задалж, файлуудыг **хувиар** (нийтийн repo биш) өгвөл Claude шалгаад, нууц мэдээлэлгүй хэсгийг (схем, бодлого) цэвэрлэж repo-д оруулах эсэхийг эзэмшигчээр батлуулна.
If the owner unzips it and shares the files **privately** (not in the public repo), Claude will check them and ask the owner before adding any cleaned, secret-free parts (schema, policies) to the repo.

## 8. Эзэмшигчийн шийдэх асуулт / Questions for the owner

1. **Ажлын цаг / Opening hours:** Да–Ба 9–18, Бя 10–16 уу, эсвэл өдөр бүр 9–20 үү? Салбар бүр өөр үү? / Mon–Fri 9–18 and Sat 10–16, or 9–20 daily? Different per branch?
2. **Эрх / Roles:** таван эрх хангалттай юу? Ахлах эмч, туслах, нягтлан хэрэгтэй юу? / Are five roles enough? Head dentist, assistant, accountant?
3. **Рентгенч харшил харах уу / Radiologist sees allergies?** (одоо: тийм / now: yes)
4. **Удирдлага онош харах / Manager sees diagnoses:** огт үгүй, эсвэл ахлах эмчийн олгосон түр зөвшөөрлөөр (v1-д)? / Never, or with temporary access granted by a head dentist (in v1)?
5. **РД заавал уу / National ID required?** Давхардлаас сэргийлэх хамгийн найдвартай арга, гэхдээ хувийн мэдээлэл нэмнэ. / Most reliable against duplicates, but adds personal data.
6. **И-Баримт / E-receipt:** хэсэгчилсэн төлбөрт хэзээ гаргах, НӨАТ-ын ангилал (нягтлантай). / When to issue for partial payments, VAT category (with the accountant).
7. **Тариф / Price list:** прототипийн 14 үйлчилгээ, үнэ зөв үү? Салбараар үнэ ялгаатай юу? / Are the prototype's 14 services and prices right? Different prices per branch?
8. **Таблет / Tablet:** 16 нас зөв босго уу? / Is 16 the right age threshold?
9. **Дахин дуудлага / Recall:** 6 сар уу? SMS оператор аль нь? / Every 6 months? Which SMS provider?
10. **Салбар / Branches:** v1-д хэдэн салбар? Хоёр дахь салбар бий юу? / How many branches in v1? Does a second branch exist yet?
11. **Серверийн багц / Server pack:** 7-р хэсгийн саналаар явах уу? / Go ahead with the proposal in section 7?
