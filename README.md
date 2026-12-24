# Үжин Дент — эмнэлгийн дотоод систем (прототип)

> **Энэ бол хийгдэж буй прототип.** Бүх өвчтөн, ажилтны нэр, утасны дугаар зохиомол. Бодит өвчтөний мэдээлэл энэ repo-д байхгүй бөгөөд хэзээ ч орохгүй.
>
> **This is a work-in-progress prototype.** All patient and staff names and phone numbers are made up. No real patient data is in this repository, and none should ever be added.

[Монгол](#монгол) · [English](#english)

---

## Монгол

### Зорилго

Нэг салбартай, цаашид олон салбар, олон эмчтэй болох шүдний эмнэлгийн өдөр тутмын ажлыг нэг системд оруулах. Энэ repo-г шинжээчид орж үзэж, шинжилж, санал өгөхөд зориулж нийтэд нээсэн. Олон талын санал авч системийг сайжруулах нь гол зорилго.

### Одоо юу хийгдсэн бэ

Прототип нь хөтөч дээр ажилладаг React апп бөгөөд өгөгдөл нь санах ойд (жишээ өгөгдөл) байна. Хуудсыг дахин ачаалахад анхны байдалдаа орно.

| Модуль | Товч |
|---|---|
| Хуваарь | Эмч тус бүрийн багана, давхардсан цаг хориглох, чирж зөөх, хүлээлгийн өрөө |
| Вэб хүсэлт | Вэбсайтаас ирсэн захиалгыг утсаар баталгаажуулж цаг болгох |
| Үзлэг | FDI 32 шүдний зураглал, гадаргуугаар тэмдэглэх, онош (ICD-10), эмчилгээний төлөвлөгөө |
| Өвчтөн | Нэг өвчтөн нэг дугаар (бүх салбарт), харшлын анхааруулга, үйл явдлын түүх |
| Рентген | Эмч захиална, рентгенч зураг оруулна |
| Касс | Нэхэмжлэх, хэсэгчилсэн төлбөр, QPay (жишээ QR), И-Баримт (жишээ) |
| Дахин дуудлага | Үзлэгийн хугацаа өнгөрсөн өвчтөнд SMS урилга (жишээ) |
| Тайлан | Орлого, цуглуулалт, сандлын ачаалал, ирээгүй цагийн хувь |
| Тохиргоо | Ажилтан, салбар, аудитын бүртгэл |
| Таблетын бүртгэл (`checkin.html`) | Ирсэн үйлчлүүлэгч таблет дээр өөрөө бүртгүүлэх: утас, эрүүл мэндийн асуулга, зөвшөөрөл, гарын үсэг |

Эрхийн загвар: ресепшн, эмч (зөвхөн өөрийн өвчтөн), рентгенч, удирдлага, системийн админ (өвчтөний мэдээлэл харахгүй). Зүүн доод буланд хэрэглэгчээ сольж эрх бүрийн харагдацыг шалгана.

### Ажиллуулах

```bash
npm install
npm run dev
```

Дараа нь терминалд гарсан хаягийг (ихэвчлэн http://localhost:5173) хөтөч дээр нээнэ. Таблетын бүртгэл: http://localhost:5173/checkin.html (туршихдаа 99000001 дугаар оруулна).

Тест: `npm test`.

### Төлөвлөсөн архитектур

Дэлгэрэнгүйг [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)-аас үзнэ үү. Товчхондоо: эмнэлгийн локал сервер дээрх Supabase (PostgreSQL + RLS), эмч нар Tailscale VPN-ээр хандана, вэбсайтын захиалга үүлэн `booking_inbox`-оос гадагш татагдана, өвчтөний мэдээлэл эмнэлгээс гарахгүй.

### Юу дутуу байна

- Бодит сантай холбогдоогүй (одоо зөвхөн санах ойн жишээ өгөгдөл)
- Нэвтрэлт (login) жинхэнэ биш, хэрэглэгч сонгох жагсаалт
- QPay, SocialPay, И-Баримт, SMS нь зөвхөн жишээ, бодитоор илгээхгүй
- Өгөгдлийн сангийн схем, `pull_bookings.py`, байршуулалтын заавар энэ repo-д хараахан ороогүй

### Хэрхэн санал өгөх вэ

[CONTRIBUTING.md](CONTRIBUTING.md) болон AI хамтын ажиллагааны дүрэм [AGENTS.md](AGENTS.md)-г үзнэ үү. Товчхондоо: асуудал, санал бүрийг **Issues** хэсэгт тусад нь бичнэ, кодын тодорхой засвар бол **Pull request** нээнэ.

---

## English

### Purpose

A system for the day-to-day work of a dental clinic that has one branch today and plans to grow to several branches and dentists. This repository is public so that experts can look at it, analyse it and suggest improvements.

### What exists now

The prototype is a React app that runs in the browser with in-memory sample data. Reloading the page resets it.

| Module | Summary |
|---|---|
| Schedule | One column per dentist, overlap prevention, drag to move, waiting room |
| Web requests | Bookings from the clinic website, confirmed by phone and turned into appointments |
| Visit | FDI 32-tooth chart, per-surface findings, ICD-10 diagnosis, treatment plan |
| Patients | One patient ID across all branches, allergy alert, event history |
| X-ray | Dentist orders, radiographer uploads |
| Billing | Invoices, partial payments, QPay (sample QR), e-receipt "ebarimt" (simulated) |
| Recall | SMS invitations to overdue patients (simulated) |
| Reports | Revenue, collection rate, chair utilisation, no-show rate |
| Settings | Staff, branches, audit log |
| Tablet check-in (`checkin.html`) | Arriving patients check themselves in on a tablet: phone, health questions, consent, signature |

Roles: receptionist, dentist (own patients only), radiographer, manager, system admin (no patient data). Switch the user in the bottom-left corner to see each role's view.

### Run it

```bash
npm install
npm run dev
```

Then open the address shown in the terminal (usually http://localhost:5173). Tablet check-in: http://localhost:5173/checkin.html (try the number 99000001).

Tests: `npm test`.

### Planned architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). In short: self-hosted Supabase (PostgreSQL with row-level security) on a server inside the clinic, staff reach it over Tailscale VPN, website bookings are pulled outward from a small cloud `booking_inbox`, and patient data never leaves the clinic.

### Not done yet

- No real database yet (in-memory sample data only)
- No real login; a user picker stands in for it
- QPay, SocialPay, ebarimt and SMS are simulated
- The database schema, `pull_bookings.py` and deployment notes are not in this repository yet

### How to give feedback

See [CONTRIBUTING.md](CONTRIBUTING.md) and the AI collaboration rules in [AGENTS.md](AGENTS.md). In short: open one **Issue** per problem or idea, and a **Pull request** for a concrete code change.
