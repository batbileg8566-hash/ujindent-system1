# Санал өгөх заавар / How to review

## Монгол

Энэ repo нийтэд нээлттэй. Хэн ч үзэж, санал өгч болно. Доорх зүйлсийг онцгойлон шалгаж өгөхийг хүсье.

### Юуг шалгах вэ

1. **Эрх ба нууцлал.** Эмч зөвхөн өөрийн өвчтөнийг харах, ресепшн онош харахгүй байх зэрэг эрхийн хуваарилалт зөв үү? Өвчтөний мэдээлэл алдагдах эрсдэл хаана байна?
2. **Ажлын урсгал.** Цаг товлох → ирэх → үзлэг → төлбөр → И-Баримт гэсэн урсгал бодит эмнэлгийн ажилд таарч байна уу? Дутуу алхам байна уу?
3. **Шүдний зураглал, онош.** FDI дугаарлалт, гадаргуугийн тэмдэглэгээ, ICD-10 онош эмнэлзүйн хувьд зөв, хангалттай юу?
4. **Төлбөр, татвар.** QPay, хэсэгчилсэн төлбөр, И-Баримтын дүрэм (хэзээ баримт гаргах) Монголын хууль, практикт нийцэж байна уу?
5. **Архитектур.** [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)-д бичсэн локал сервер + VPN + гадагш татах загвар аюулгүй, хялбар уу? Илүү сайн хувилбар бий юу?
6. **Хэрэглэхэд хялбар байдал.** Утас, таблет дээр, ачаалалтай өдөр ресепшн хурдан ажиллаж чадах уу?

### Хэрхэн бичих вэ

- **Issue:** асуудал, санал бүрийг тусад нь. Гарчигт модулийн нэрийг бичнэ (жишээ нь "Касс: хэсэгчилсэн төлбөрийн баримт"). Юу болж байгаа, юу болох ёстой, яагаад гэдгийг бичнэ.
- **Pull request:** тодорхой кодын засвар. Нэг PR-д нэг өөрчлөлт.
- **Хэл:** монгол эсвэл англи, аль нь ч болно.

### Хориглох зүйл

- Бодит өвчтөний нэр, утас, регистр, оношийг issue, код, зурагт хэзээ ч бүү оруулна уу.
- Нууц үг, API түлхүүр (QPay, SMS, Supabase гэх мэт) кодонд бүү бичнэ үү. `.env` ашиглана.

---

## English

This repository is public, and anyone may look and comment. These are the areas where feedback helps most.

### What to look at

1. **Access and privacy.** Is the role split right (dentists see only their own patients, reception never sees diagnoses)? Where could patient data leak?
2. **Workflow.** Does booking → arrival → visit → payment → e-receipt match how a real clinic works? Is a step missing?
3. **Tooth chart and diagnosis.** Are FDI numbering, surface marking and ICD-10 diagnoses clinically correct and sufficient?
4. **Payments and tax.** Do QPay, partial payments and the e-receipt (ebarimt) rules fit Mongolian law and practice?
5. **Architecture.** Is the local server + VPN + outbound-pull design in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) safe and simple enough? Is there a better option?
6. **Usability.** Can reception work quickly on a phone or tablet on a busy day?

### How to write feedback

- **Issue:** one per problem or idea. Start the title with the module (for example "Billing: receipt for partial payment"). Say what happens, what should happen, and why.
- **Pull request:** for a concrete code change, one change per PR.
- **Language:** Mongolian or English.

### Never

- Never put real patient names, phone numbers, ID numbers or diagnoses in issues, code or screenshots.
- Never commit passwords or API keys (QPay, SMS, Supabase and so on). Use `.env`.
