# Төлөв / Status

_Сүүлд шинэчилсэн / Last updated: 2026-12-23 (Claude)_

## Одоогийн төлөв / Current state

- **Прототип / Prototype:** React (Vite) апп, хөтөч дээр санах ойн жишээ өгөгдөлтэй ажиллана. Бодит сантай холбогдоогүй. / React (Vite) app with in-memory sample data. No real database yet.
- **Модулиуд / Modules:** хуваарь, вэб хүсэлт, үзлэг (FDI шүдний зураглал), өвчтөн, рентген, касс, дахин дуудлага, тайлан, тохиргоо, таблетын бүртгэл (`checkin.html`). / Schedule, web requests, visit (FDI tooth chart), patients, X-ray, billing, recall, reports, settings, tablet check-in (`checkin.html`).
- **Туршилт / Testing:** `npm run build` амжилттай. Бүх эрх, цэсээр нэг удаа автомат дарж үзэхэд алдаа гараагүй. Автомат тест (unit test) хараахан байхгүй. / `npm run build` passes. One automated click-through of every role and menu showed no errors. No unit tests yet.
- **Өгөгдөл / Data:** бүх нэр, утас зохиомол. / All names and phone numbers are made up.

## Сүүлийн өөрчлөлт / Latest changes

| Огноо / Date | Хэн / Who | Commit | Өөрчлөлт / Change |
|---|---|---|---|
| 2026-12-23 | Claude | `c2d3943` | Прототип, README, санал өгөх заавар, архитектур, таблетын бүртгэл / Prototype, README, review guide, architecture, tablet check-in |
| 2026-12-23 | Claude | `ad8efc9` | AGENTS.md, collaboration хавтас, Issue/PR загвар / AGENTS.md, collaboration folder, issue and PR templates |
| 2026-12-23 | Claude | PR #1 | D-005, D-006 бүртгэсэн, AGENTS.md 7-р хэсэг / Recorded D-005, D-006, AGENTS.md section 7 |
| 2026-12-23 | Claude | _энэ PR / this PR_ | D-007: хөгжүүлэлтийн 5 үе шат / D-007: five development stages |

## Дараагийн ажил / Next work

Дараалал: [D-007](DECISIONS.md). Үе шат бүрийг эзэмшигч тусад нь зөвшөөрнө. / Order: [D-007](DECISIONS.md). The owner approves each stage separately.

| # | Ажил / Work | Хэн / Who | Төлөв / State |
|---|---|---|---|
| 0 | Одоогийн кодын бие даасан аудит / Independent audit of the current code | Bronny James | Дууссан, тайлан эзэмшигчид хувиар / Done, report sent to the owner privately |
| 1 | Шаардлага батлуулах: серверийн багц, өгөгдөл, эрхийн хүснэгт, бизнесийн дүрэм / Approve requirements: server pack, data, role table, business rules | Эзэмшигч, Claude, Bronny James / Owner, Claude, Bronny James | Дараагийнх / Next |
| 2 | Regression тест, `app.jsx`-ийг компонентод хуваах / Regression tests, split `app.jsx` into components | Claude | Эзэмшигчийн зөвшөөрөл хүлээж буй / Awaiting owner approval |
| 3 | Схем, RLS, бүрэн бүтэн байдал, цагийн логик / Schema, RLS, integrity, scheduling | Claude | Төлөвлөсөн / Planned |
| 4 | Бүртгэл, зөвшөөрөл / Registration and consent | Claude | Төлөвлөсөн / Planned |
| 5 | Responsive дизайн, accessibility / Responsive design and accessibility | Claude | Төлөвлөсөн / Planned |

## Нээлттэй асуулт / Open questions

- `main` branch-ийг хамгаалах (Settings > Branches, "require a pull request") эсэх / Whether to protect `main` (Settings > Branches, "require a pull request") — **Эзэмшигч / Owner**
- Repo хэзээ private болох вэ? / When does this repo go back to private? — **Эзэмшигч / Owner**
