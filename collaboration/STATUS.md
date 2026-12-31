# Төлөв / Status

_Сүүлд шинэчилсэн / Last updated: 2026-12-24 (Claude)_

## Одоогийн төлөв / Current state

- **Прототип / Prototype:** React (Vite) апп, хөтөч дээр санах ойн жишээ өгөгдөлтэй ажиллана. Бодит сантай холбогдоогүй. / React (Vite) app with in-memory sample data. No real database yet.
- **Модулиуд / Modules:** хуваарь, вэб хүсэлт, үзлэг (FDI шүдний зураглал), өвчтөн, рентген, касс, дахин дуудлага, тайлан, тохиргоо, таблетын бүртгэл (`checkin.html`). / Schedule, web requests, visit (FDI tooth chart), patients, X-ray, billing, recall, reports, settings, tablet check-in (`checkin.html`).
- **Өгөгдлийн сан / Database:** [supabase/](../supabase/README.md) схем, дүрэм, RLS (3-р үе шат, хяналтад). / Schema, rules and RLS (stage 3, in review).
- **Туршилт / Testing:** `npm test` (Vitest): 117 тест (дэлгэц 62, өгөгдлийн сан 55), үлдсэн 7 зөрүү todo ([KNOWN_GAPS](../docs/KNOWN_GAPS.md)). `npm run build` амжилттай. / `npm test` (Vitest): 117 tests (62 screens, 55 database), 7 remaining gaps as todo. `npm run build` passes.
- **Код / Code:** `src/app.jsx` (бүрхүүл / shell), `src/views/`, `src/components/`, `data.js`, `utils.js`, `ui.jsx`, `context.js`.
- **Шаардлага / Requirements:** [docs/REQUIREMENTS.md](../docs/REQUIREMENTS.md), эзэмшигч баталсан / approved by the owner.
- **Өгөгдөл / Data:** бүх нэр, утас зохиомол. / All names and phone numbers are made up.

## Сүүлийн өөрчлөлт / Latest changes

| Огноо / Date | Хэн / Who | Commit | Өөрчлөлт / Change |
|---|---|---|---|
| 2026-12-23 | Claude | `c2d3943` | Прототип, README, санал өгөх заавар, архитектур, таблетын бүртгэл / Prototype, README, review guide, architecture, tablet check-in |
| 2026-12-23 | Claude | `ad8efc9` | AGENTS.md, collaboration хавтас, Issue/PR загвар / AGENTS.md, collaboration folder, issue and PR templates |
| 2026-12-23 | Claude | PR #1 | D-005, D-006 бүртгэсэн, AGENTS.md 7-р хэсэг / Recorded D-005, D-006, AGENTS.md section 7 |
| 2026-12-23 | Claude | PR #2 | D-007: хөгжүүлэлтийн 5 үе шат / D-007: five development stages |
| 2026-12-24 | Claude, Bronny James | PR #3 | Шаардлага, эзэмшигчийн 17 шийдвэр / Requirements with 17 owner decisions |
| 2026-12-24 | Claude | PR #4 | 2-р үе шат: тест, кодыг хуваах / Stage 2: tests and code split |
| 2026-12-24 | Claude | PR #5 | 3-р үе шат (1): өгөгдлийн сан, RLS / Stage 3 (1): database and RLS |
| 2026-12-24 | Claude | _энэ PR / this PR_ | 3-р үе шат (2): дэлгэцийн зөрүүг засав / Stage 3 (2): screen-side gap fixes |

## Дараагийн ажил / Next work

Дараалал: [D-007](DECISIONS.md). Үе шат бүрийг эзэмшигч тусад нь зөвшөөрнө. / Order: [D-007](DECISIONS.md). The owner approves each stage separately.

| # | Ажил / Work | Хэн / Who | Төлөв / State |
|---|---|---|---|
| 0 | Одоогийн кодын бие даасан аудит / Independent audit of the current code | Bronny James | Дууссан, тайлан эзэмшигчид хувиар / Done, report sent to the owner privately |
| 1 | Шаардлага батлуулах / Approve requirements | Эзэмшигч, Claude, Bronny James / Owner, Claude, Bronny James | Дууссан, PR #3 / Done |
| 2 | Regression тест, `app.jsx`-ийг компонентод хуваах / Regression tests, split `app.jsx` into components | Claude | Дууссан, PR #4 / Done |
| 3 | Схем, RLS, бүрэн бүтэн байдал, цагийн логик / Schema, RLS, integrity, scheduling | Claude | Хийгдэж буй: өгөгдлийн сан PR #5, дэлгэцийн засвар энэ PR / In progress: database in PR #5, screen fixes in this PR |
| 4 | Бүртгэл, зөвшөөрөл / Registration and consent | Claude | Төлөвлөсөн / Planned |
| 5 | Responsive дизайн, accessibility / Responsive design and accessibility | Claude | Төлөвлөсөн / Planned |

## Нээлттэй асуулт / Open questions

- `main` branch-ийг хамгаалах (Settings > Branches, "require a pull request") эсэх / Whether to protect `main` (Settings > Branches, "require a pull request") — **Эзэмшигч / Owner**
- Repo хэзээ private болох вэ? / When does this repo go back to private? — **Эзэмшигч / Owner**
