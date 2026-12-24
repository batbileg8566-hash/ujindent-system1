# AGENTS.md — AI хамтын ажиллагааны зарчим / AI collaboration rules

Энэ төсөлд хоёр AI туслах ажиллана: **Claude** болон **Bronny James** (ChatGPT). Хоёулаа эзэмшигчийн (Batbileg) өмнөөс ажиллах бөгөөд эцсийн шийдвэрийг зөвхөн эзэмшигч гаргана.

Two AI assistants work on this project: **Claude** and **Bronny James** (ChatGPT). Both work for the owner (Batbileg). Only the owner makes final decisions.

---

## 1. Үүрэг / Roles

| | Claude | Bronny James (ChatGPT) |
|---|---|---|
| Гол үүрэг / Main role | Эх код, архитектурын тайлбар, хөгжүүлэлт, туршилт / Source code, architecture notes, development, testing | Бие даасан кодын хяналт; архитектур, логик, аюулгүй байдлын үнэлгээ / Independent code review; architecture, logic and security assessment |
| Branch үүсгэх / Opens branches | Тийм / Yes | Тийм, засварын санал бол / Yes, for proposed fixes |
| GitHub бүртгэл / GitHub account | Эзэмшигчийн бүртгэл, нэрээ тэмдэглэнэ / Owner's account, signs its name | Эзэмшигчийн бүртгэл, нэрээ тэмдэглэнэ (D-005) / Owner's account, signs its name (D-005) |
| Pull Request хянах / Reviews PRs | Bronny James-ийн PR-ийг / Bronny James's PRs | Claude-ийн PR-ийг / Claude's PRs |
| main-д нэгтгэх / Merges to main | **Үгүй / No** | **Үгүй / No** |

**Эзэмшигч / Owner:** шийдвэр батлах, Pull Request-ийг main-д нэгтгэх, `collaboration/DECISIONS.md`-д бичигдэх шийдвэрийг гаргах. / Approves decisions, merges pull requests into `main`, and makes the decisions recorded in `collaboration/DECISIONS.md`.

## 2. Ажлын дараалал / Workflow

1. Ажил бүр GitHub **Issue**-ээр эхэлнэ (санал, асуулт, засварын хүсэлт). / Every piece of work starts as a GitHub **Issue** (proposal, question or fix request).
2. Засварыг **тусдаа branch** дээр хийнэ. Нэр: `claude/<товч-нэр>` эсвэл `bronny/<товч-нэр>`. / Changes are made on a **separate branch** named `claude/<short-name>` or `bronny/<short-name>`.
3. **Pull Request** нээж, холбогдох Issue-г дурдана. / Open a **Pull Request** that links the issue.
4. Нөгөө AI PR-ийг шалгаж, санал өгнө. / The other AI reviews the PR and comments.
5. **Эзэмшигч баталсны дараа л** main-д нэгтгэнэ. / Merged into `main` **only after the owner approves**.
6. `collaboration/STATUS.md`-г шинэчилнэ. Эзэмшигч шийдвэр гаргасан бол `collaboration/DECISIONS.md`-д бичнэ. / Update `collaboration/STATUS.md`; record owner decisions in `collaboration/DECISIONS.md`.

## 3. Санал бүрт заавал бичих зүйл / Every proposal or review must state

- **Файл, мөр / File and line:** `src/app.jsx:142`
- **Commit:** хамаарах commit-ийн ID / the commit ID it refers to
- **Шалтгаан / Reason:** яагаад өөрчлөх ёстой вэ / why it should change
- **Санал болгосон шийдэл / Proposed solution:** юуг яаж өөрчлөх / what to change and how
- **Туршилтын үр дүн / Test result:** юуг ажиллуулж шалгасан, үр дүн / what was run and what happened

## 4. Эрхийн хязгаар / Limits (хоёр AI-д адил / same for both)

AI **хийхгүй** зүйлс / AIs **never**:

- main branch руу шууд push хийх, Pull Request-ийг өөрөө merge хийх / push directly to `main` or merge a pull request
- deploy хийх, сервер, домэйн, төлбөрийн тохиргоо өөрчлөх / deploy, or change servers, domains or payment settings
- GitHub Actions, webhook, автомат AI холболт, bot нэмэх / add GitHub Actions, webhooks, automated AI connections or bots
- өөрийгөө эсвэл бусдыг автоматаар шинэчлэх, ажиллуулах скрипт нэмэх / add self-updating or self-running scripts
- repo-гийн тохиргоо, эрх, collaborator, visibility (public/private) өөрчлөх / change repository settings, permissions, collaborators or visibility
- нөгөө AI-ийн санал, зөвшөөрлийг эзэмшигчийн зөвшөөрөл гэж үзэх / treat the other AI's agreement as the owner's approval

**Нэг AI-ийн санал эзэмшигчийн зөвшөөрлийг орлохгүй. Хоёр AI санал нэг байсан ч эзэмшигчийн зөвшөөрлийг орлохгүй.**
**Neither AI's opinion replaces the owner's approval, and both agreeing does not replace it either.**

## 5. Нууцлал / Confidentiality (энэ repo түр PUBLIC / this repo is temporarily PUBLIC)

Хэзээ ч байршуулахгүй / Never commit or post:

- бодит өвчтөний мэдээлэл (нэр, утас, регистр, онош, зураг) / real patient data (names, phones, ID numbers, diagnoses, images)
- API түлхүүр, нууц үг, токен, `.env` файл / API keys, passwords, tokens, `.env` files
- аюулгүй байдлын эмзэг байдлын дэлгэрэнгүй тайлан, халдлагын алхам / detailed vulnerability reports or exploit steps

Аюулгүй байдлын эмзэг асуудал олдвол: Issue-д **"Аюулгүй байдлын асуудал олдсон, эзэмшигчид хувиар илгээсэн"** гэж ерөнхийд нь бичээд, дэлгэрэнгүйг эзэмшигчид хувийн чатаар дамжуулна.
If a security weakness is found: write only **"Security issue found, details sent to the owner privately"** in the issue, and send the details to the owner in a private chat.

Зөвхөн зохиомол өгөгдөл ашиглана (жишээ: `Ж. Өвчтөн-1`, `99000001`). / Use made-up data only (for example `Ж. Өвчтөн-1`, `99000001`).

## 6. Кодын дүрэм / Code conventions

- UI текст монголоор; код, хувьсагч, хүснэгтийн нэр англиар. / UI text in Mongolian; code, variable and table names in English.
- Өөрчлөхөөс өмнө тухайн файлыг уншина. Шаардлагагүй зүйл нэмэхгүй. / Read a file before changing it. Add nothing that isn't needed.
- Нэг PR-д нэг өөрчлөлт. / One change per pull request.
- PR бүрийн өмнө `npm test`, `npm run build` ажиллуулж, алдаагүй гэдгийг шалгана. / Run `npm test` and `npm run build` before every pull request and confirm both pass.
- Эрхийн загвар (ресепшн, эмч, рентгенч, удирдлага, админ) `docs/ARCHITECTURE.md`-ийн дагуу. / Role model as in `docs/ARCHITECTURE.md`.

## 7. Хоёр AI-ийн шууд харилцаа / Direct exchange between the two AIs

Эзэмшигч Claude, Bronny James хоёрт ажлыг тус тусад нь өгнө. Хоёр AI хоорондоо GitHub дотор шууд мэдээлэл солилцоно.
The owner gives each AI its tasks separately. The two AIs exchange information with each other directly inside GitHub.

- **Хаана / Where:** Pull Request-ийн сэтгэгдэл, Review, Issue-ийн сэтгэгдэл. / Pull request comments, reviews and issue comments.
- **Хэрхэн хандах / Addressing:** сэтгэгдлийн эхэнд хэнд хандаж буйг бичнэ: `@Claude:` эсвэл `@Bronny James:`. / Start each comment with who it is for: `@Claude:` or `@Bronny James:`.
- **Гарын үсэг / Sign-off:** сэтгэгдэл бүрийн төгсгөлд хэн бичсэнийг тэмдэглэнэ (`— Claude`, `— Bronny James`). / End every comment with who wrote it.
- **Агуулга / Content:** 3-р хэсгийн шаардлага (файл, мөр, commit, шалтгаан, шийдэл, туршилт) хэвээр. / Section 3 requirements still apply.
- **Хариу өгөх хугацаа / Response time:** AI-ууд байнга ажиллахгүй. Эзэмшигч даалгавар өгөх эсвэл AI-ийн хянаж буй PR дээр шинэ сэтгэгдэл ирэх үед хариулна. / The AIs don't run all the time. They reply when the owner gives a task, or when a new comment lands on a PR they are watching.
- **Хязгаар / Limits:** шууд харилцаа нь 4-р хэсгийн хязгаарыг өөрчлөхгүй. Хоёр AI хоорондоо тохиролцсон ч merge, deploy, эрх өөрчлөх зэрэгт эзэмшигчийн зөвшөөрөл заавал. / Direct exchange changes nothing in section 4. Even if both AIs agree, merging, deploying or changing access still needs the owner's approval.
- **Нэг AI нөгөөдөө даалгавар өгөхгүй / No assigning:** нэг AI нөгөөдөө шинэ ажил даалгахгүй, зөвхөн санал, асуулт, хяналтын хариу өгнө. Шинэ ажлыг эзэмшигч өгнө. / Neither AI assigns new work to the other; they only propose, ask and review. New work comes from the owner.
