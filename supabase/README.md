# Өгөгдлийн сан / Database (Supabase, PostgreSQL)

[Шаардлага](../docs/REQUIREMENTS.md)-ын 3-р үе шат. Одоогийн прототип (`src/`) энэ сантай хараахан холбогдоогүй.
Stage 3 of the [requirements](../docs/REQUIREMENTS.md). The prototype in `src/` doesn't use this database yet.

| Файл / File | Агуулга / Contents |
|---|---|
| `migrations/20261224000001_schema.sql` | Хүснэгт, хязгаарлалт / Tables and constraints |
| `migrations/20261224000002_rules.sql` | Бизнесийн дүрэм, аудит, функц / Business rules, audit, functions |
| `migrations/20261224000003_rls.sql` | Эрх бүрийн хандалт (RLS) / Access per role (RLS) |

## Гол шийдлүүд / Key choices

- **Давхцал / Overlaps:** эмч ба өвчтөний давхцлыг `exclude using gist` хязгаарлалт хаана. Хоёр ресепшн нэгэн зэрэг захиалсан ч нэг нь л амжилттай. / Exclusion constraints block dentist and patient overlaps, also when two receptionists book at once.
- **Ажлын цаг / Hours:** эмчийн хуваарь 9:00–20:00 дотор, баярын өдөр хаалттай, цагийг Asia/Ulaanbaatar-аар шалгана. / Schedules within 9:00–20:00, holidays closed, times checked in Asia/Ulaanbaatar.
- **Үзлэг / Visits:** `visits` тусдаа ID-тай. `sign_visit()` тэмдэглэлийг түгжиж, нэхэмжлэх үүсгэнэ, давтан дуудсан ч нэг. / `sign_visit()` locks notes and creates the invoice once.
- **Мөнгө / Money:** нэхэмжлэхийн дүн, төлөвийг зөвхөн trigger тооцно. Үлдэгдлээс их төлбөр, нэг нэхэмжлэхэд хоёр нээлттэй QPay, төлбөрийн дараа мөр засах хориотой. Буцаалт: удирдлага. И-Баримт төлбөр бүрт. / Totals and status come only from triggers; no overpayment, one open QPay request per invoice, lines lock after payment; refunds by a manager; one e-receipt per payment.
- **Эмзэг мэдээлэл / Sensitive data:** онош, харшил, рентгенийг `read_medical_records()`, `read_patient_clinical()`, `read_xrays()`-ээр уншина, уншилт бүр `audit_log`-д. Шууд SELECT зөвхөн өөрийн ноорог, рентгенчийн ажлын жагсаалтад. / Diagnoses, allergies and X-rays are read through functions that audit every read; direct SELECT only for own drafts and the radiologist worklist.
- **Устгахгүй / No deletes:** DELETE эрх хэнд ч үгүй, trigger ч хаана. Ноорог тэмдэглэлийг `is_active = false` болгоно. / Nobody can DELETE; drafts are deactivated.

## Туршилт / Tests

`npm test` нь эдгээр migration-ыг PGlite (WASM PostgreSQL) дээр ажиллуулж, `tests/db/` дахь 37 тестээр шалгана. Supabase-ийн `auth.uid()`-г тест орлуулна. / `npm test` runs these migrations on PGlite and checks them with 37 tests in `tests/db/`; Supabase's `auth.uid()` is stubbed.

## Хараахан байхгүй / Not yet

- Таблетын бүртгэлийн үйлчилгээ, `patient_consents` бичих (4-р үе шат). / Tablet check-in service (stage 4).
- Вэб хүсэлт татах, QPay, И-Баримт, SMS ажлын тусгай DB эрх (`job_*`). / Dedicated DB roles for the sync, QPay, e-receipt and SMS jobs.
- Storage-ийн бодлого (рентген файл). / Storage policies for X-ray files.
- Бодит Supabase дээр туршаагүй. / Not yet tried on a real Supabase instance.
