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

### D-005 · 2026-12-23 · Bronny James өөрийн GitHub бүртгэлээр ажиллана / Bronny James uses its own GitHub account
- **Шийдвэр / Decision:** Bronny James (ChatGPT) Pull Request-ийг өөрийн GitHub бүртгэлээр нээнэ. / Bronny James (ChatGPT) opens pull requests from its own GitHub account.
- **Санал болгосон арга / Suggested method:** repo нийтэд нээлттэй тул fork хийж, fork-оосоо PR нээнэ. Ингэвэл нэмэлт эрх олгох шаардлагагүй. / Because the repo is public, fork it and open PRs from the fork, so no extra access is granted.

### D-006 · 2026-12-23 · Хоёр AI GitHub дотор шууд харилцана / The two AIs talk directly in GitHub
- **Шийдвэр / Decision:** Claude, Bronny James хоёр PR, Issue-ийн сэтгэгдлээр шууд мэдээлэл солилцоно. Эзэмшигч ажлыг тус тусад нь өгнө. / Claude and Bronny James exchange information directly through PR and issue comments. The owner gives each its tasks separately.
- **Дүрэм / Rules:** [../AGENTS.md](../AGENTS.md), 7-р хэсэг / section 7
