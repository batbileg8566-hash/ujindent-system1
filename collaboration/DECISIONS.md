# Шийдвэрийн түүх / Decision log

Зөвхөн **эзэмшигчийн баталсан** шийдвэрийг бичнэ. AI-ийн санал, хоёр AI-ийн санал нэгдсэн нь шийдвэр биш.
Only decisions **approved by the owner** go here. An AI's proposal, or both AIs agreeing, is not a decision.

Хэлбэр / Format: дугаар, огноо, шийдвэр, шалтгаан, холбоос (Issue/PR/commit). / Number, date, decision, reason, link (issue, PR or commit).

---

### D-001 · 2026-12-23 · Repo түр нийтэд нээлттэй / Repo temporarily public
- **Шийдвэр / Decision:** Эх кодыг `ujindent-system1` нэртэй түр PUBLIC repo-д байршуулна. / Source code goes in the temporary public repo `ujindent-system1`.
- **Шалтгаан / Reason:** Шинжээчид, AI туслахууд линкээр орж хянах боломжтой болгох. / Let experts and AI assistants review it by link.
- **Нөхцөл / Condition:** Бодит өвчтөний мэдээлэл, API түлхүүр, нууц үг, `.env`, эмзэг байдлын дэлгэрэнгүй тайланг оруулахгүй. Зөвхөн цэвэрлэсэн код, зохиомол өгөгдөл. / No real patient data, API keys, passwords, `.env` files or detailed vulnerability reports; cleaned code and made-up data only.

### D-002 · 2026-12-23 · Хоёр AI-ийн хамтын ажиллагаа / Two-AI collaboration
- **Шийдвэр / Decision:** Claude хөгжүүлэлт, туршилт хийнэ. Bronny James (ChatGPT) бие даасан хяналт, архитектур, логик, аюулгүй байдлын үнэлгээ хийнэ. / Claude develops and tests; Bronny James (ChatGPT) does independent review and architecture, logic and security assessment.
- **Дүрэм / Rules:** [../AGENTS.md](../AGENTS.md)

### D-003 · 2026-12-23 · Зөвхөн эзэмшигч main-д нэгтгэнэ / Only the owner merges to main
- **Шийдвэр / Decision:** Засвар бүр тусдаа branch, Pull Request-ээр. Эзэмшигч баталсны дараа л main-д нэгтгэнэ. Автомат merge, deploy, өөрийгөө шинэчлэх үйлдэл байхгүй. / Every change goes through its own branch and pull request, merged into `main` only after the owner approves. No automatic merge, deploy or self-updating actions.

### D-004 · 2026-12-23 · Автомат холболт идэвхжүүлэхгүй / No automation yet
- **Шийдвэр / Decision:** Автомат AI холболт, GitHub Actions, нэмэлт эрхийг одоохондоо идэвхжүүлэхгүй. / No automated AI connections, GitHub Actions or extra permissions for now.

### D-005 · 2026-12-23 · Bronny James эзэмшигчийн GitHub бүртгэлээр бичнэ / Bronny James posts from the owner's GitHub account
- **Шийдвэр / Decision:** Bronny James (ChatGPT) эзэмшигчийн холбосон GitHub бүртгэлээр сэтгэгдэл, санал бичнэ. Тусдаа бүртгэл, fork ашиглахгүй. / Bronny James (ChatGPT) comments and proposes from the GitHub account the owner connected. No separate account or fork.
- **Нөхцөл / Condition:** Bronny James сэтгэгдэл бүрийн эхэнд эсвэл төгсгөлд нэрээ тэмдэглэнэ, ингэснээр эзэмшигчийн өөрийн бичсэнээс ялгагдана. Эзэмшигчийн бүртгэлээр бичсэн ч энэ нь эзэмшигчийн зөвшөөрөл биш. / Bronny James marks its name on every comment so it can be told apart from the owner's own words. Posting from the owner's account is never the owner's approval.

### D-006 · 2026-12-23 · Хоёр AI GitHub дотор шууд харилцана / The two AIs talk directly in GitHub
- **Шийдвэр / Decision:** Claude, Bronny James хоёр PR, Issue-ийн сэтгэгдлээр шууд мэдээлэл солилцоно. Эзэмшигч ажлыг тус тусад нь өгнө. / Claude and Bronny James exchange information directly through PR and issue comments. The owner gives each its tasks separately.
- **Дүрэм / Rules:** [../AGENTS.md](../AGENTS.md), 7-р хэсэг / section 7

### D-007 · 2026-12-23 · Хөгжүүлэлтийн 5 үе шат / Five development stages
- **Шийдвэр / Decision:** Хөгжүүлэлтийг дараах дарааллаар явуулна. / Development follows this order:
  1. **Шаардлага батлуулах / Approve requirements:** серверийн багц, өгөгдлийн шаардлага, ажилтны эрхийн хүснэгт, бизнесийн дүрэм (цаг, төлбөр, SMS, таблет). / Server pack, data requirements, staff role and access table, business rules (scheduling, payments, SMS, tablet).
  2. **Regression тест, компонентод хуваах / Regression tests and component split:** одоогийн зөв ажиллагааг тестээр бэхэлж, `app.jsx`-ийг хуваана. Ажиллагаа өөрчлөгдөхгүй. / Lock in current correct behaviour with tests and split `app.jsx`. No behaviour change.
  3. **Схем, RLS, бүрэн бүтэн байдал, цагийн логик / Schema, RLS, integrity, scheduling:** үзлэг, нэхэмжлэхийн бүрэн бүтэн байдал, цаг давхцахаас хамгаалалтыг өгөгдлийн сангийн түвшинд, эрх тус бүрийн RLS тесттэй. / Visit and invoice integrity and overlap protection at the database level, with RLS tests per role.
  4. **Бүртгэл, зөвшөөрөл / Registration and consent:** таблетын бүртгэл, зөвшөөрлийн хувилбар, үнэн зөв баталгаажуулалт. / Tablet check-in, consent versions, accurate validation.
  5. **Responsive дизайн, accessibility / Responsive design and accessibility:** бодит browser, төхөөрөмж дээр шалгана. / Checked in real browsers and devices.
- **Нөхцөл / Conditions:**
  - Аудитад илэрсэн сөрөг нөхцөлийг regression тестэд "зөв" гэж бэхлэхгүй, засварын шалгуур болгон тусад нь тэмдэглэнэ. / Negative cases found in the audit are recorded separately as fix criteria, never locked in as correct behaviour.
  - Үе шат бүрийн PR, тестийн үр дүнг эзэмшигч хянаж, тусад нь зөвшөөрнө. Энэ шийдвэр код засах, merge, deploy хийх зөвшөөрөл биш. / The owner reviews and approves each stage's PR and test results separately. This decision does not approve any code change, merge or deploy.
  - Бодит төхөөрөмжийн шалгалт, нөөцөөс сэргээх туршилтгүйгээр ашиглалтад (production) гаргахгүй. / Nothing goes to production without real-device checks and a backup-restore test.
- **Холбоос / Link:** PR #1-ийн хэлэлцүүлэг (Claude, Bronny James) / PR #1 discussion (Claude, Bronny James)
