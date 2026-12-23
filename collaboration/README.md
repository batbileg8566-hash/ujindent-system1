# Санал солилцох журам / How proposals are exchanged

Энэ хавтас нь Claude, Bronny James (ChatGPT) болон эзэмшигчийн хамтын ажлыг бүртгэнэ. Дүрмийн бүрэн хувилбар: [../AGENTS.md](../AGENTS.md).
This folder records the joint work of Claude, Bronny James (ChatGPT) and the owner. Full rules: [../AGENTS.md](../AGENTS.md).

## Файлууд / Files

| Файл / File | Агуулга / Contents | Хэн шинэчлэх / Who updates |
|---|---|---|
| [STATUS.md](STATUS.md) | Одоогийн төлөв, сүүлийн өөрчлөлт, дараагийн ажил / Current state, latest change, next work | Claude, Bronny James (PR-ээр / via PR) |
| [DECISIONS.md](DECISIONS.md) | Эзэмшигчийн баталсан шийдвэр / Decisions the owner approved | Зөвхөн эзэмшигчийн шийдвэрийг / Owner decisions only |

## Урсгал / Flow

```
Issue (санал / асуулт / засварын хүсэлт)
   │
   ▼
branch: claude/<нэр> эсвэл bronny/<нэр>
   │
   ▼
Pull Request ──▶ нөгөө AI хянаж санал өгнө (Review)
   │
   ▼
Эзэмшигч батлах эсвэл татгалзах ──▶ main-д нэгтгэнэ (зөвхөн эзэмшигч)
   │
   ▼
STATUS.md шинэчлэх, шаардлагатай бол DECISIONS.md-д бичих
```

## Issue-ийн төрөл / Issue types

GitHub дээр **New issue** дарахад загвар гарна. / Templates appear when you press **New issue** on GitHub.

| Загвар / Template | Хэзээ / When |
|---|---|
| Санал / Proposal | Шинэ функц, архитектурын өөрчлөлт санал болгох / Propose a feature or architecture change |
| Асуулт / Question | Эзэмшигч эсвэл нөгөө AI-аас тодруулах / Ask the owner or the other AI |
| Засварын хүсэлт / Fix request | Алдаа, логикийн буруу зүйл олсон / Report a bug or logic error |
| Хяналтын хариу / Review response | Санал, хяналтад хариу өгөх / Respond to a proposal or review |

## Санал бичих хэлбэр / How to write a proposal

Санал бүр эдгээрийг агуулна / Every proposal includes:

1. **Файл, мөр / File and line** — `src/app.jsx:142`
2. **Commit** — хамаарах commit ID / related commit ID
3. **Шалтгаан / Reason**
4. **Санал болгосон шийдэл / Proposed solution**
5. **Туршилтын үр дүн / Test result**

## Хариу өгөх / Responding

- Санал нийлж байвал: **"Санал нийлж байна"** + шалгасан зүйл. / If you agree: **"Agree"** plus what you checked.
- Санал зөрвөл: шалтгаан, өөр шийдэл, нотолгоо. / If you disagree: reason, alternative and evidence.
- Шийдэж чадахгүй бол эзэмшигчээс асууна (`Question` загвар). / If it can't be settled, ask the owner (`Question` template).

## Анхааруулга / Warning

Энэ repo түр **PUBLIC**. Бодит өвчтөний мэдээлэл, түлхүүр, нууц үг, эмзэг байдлын дэлгэрэнгүйг энд бичихгүй. Эмзэг асуудлыг эзэмшигчид хувийн чатаар.
This repo is temporarily **PUBLIC**. No real patient data, keys, passwords or vulnerability details here. Send sensitive issues to the owner privately.
