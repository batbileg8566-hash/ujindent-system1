# Төлөвлөсөн архитектур / Planned architecture

> Энэ бол төлөвлөгөө. Одоогийн прототип зөвхөн хөтөч дээрх жишээ өгөгдөлтэй.
> This is the plan. The current prototype runs in the browser with sample data only.

## Бүрэлдэхүүн / Components

1. **Вэбсайт / Website.** Цэвэр HTML/CSS/JS, GitHub Pages. Онлайн захиалгын маягттай. / Plain HTML/CSS/JS on GitHub Pages, with an online booking form.
2. **Дотоод систем / Internal system.** React (Vite) + Supabase (self-hosted) эмнэлгийн локал сервер дээр. Эмч, ресепшн утас, таблетаас Tailscale VPN-ээр хандана. Өвчтөний мэдээлэл эмнэлгээс гарахгүй. / React (Vite) + self-hosted Supabase on a server inside the clinic. Staff reach it from phones and tablets over Tailscale VPN. Patient data stays inside the clinic.
3. **Гүүр / Bridge.** Үүлэн Supabase дахь жижиг `booking_inbox` хүснэгт. Вэбсайт зөвхөн INSERT хийнэ (нэр, утас, хүссэн цаг). Дотоод сервер минут тутам гадагш татаж авна. Эмнэлгийн сервер рүү орох порт нээхгүй. / A small `booking_inbox` table in cloud Supabase. The website can only INSERT (name, phone, requested time). The clinic server pulls from it every minute. No inbound port is opened to the clinic server.

```
Вэбсайт ──HTTPS INSERT──▶ үүлэн booking_inbox
                                 ▲
Дотоод сервер (pull, 1 мин) ─────┘
      │
      ▼
booking_requests ─▶ ресепшн баталгаажуулна ─▶ appointments

Локал Supabase: PostgreSQL (RLS) · Auth · Storage (рентген, хаалттай) · Realtime
Ажилтны утас/таблет ──Tailscale VPN──▶ React апп
Касс ─▶ QPay / SocialPay / Monpay / Storepay ──webhook──▶ Edge Function ─▶ invoices(paid) ─▶ И-Баримт
recall/сануулгын cron ─▶ sms_log ─▶ SMS gateway
Нөөцлөлт: шөнө бүр pg_dump + storage ─▶ гадаад диск + шифрлэгдсэн хуулбар
```

## Эрх (RLS) / Roles (row-level security)

| Эрх / Role | Хандах / Access |
|---|---|
| admin / manager | Бүгд / Everything |
| dentist | Зөвхөн өөрийн цаг, онош, нэхэмжлэх / Only own appointments, diagnoses, invoices |
| receptionist | Цаг, касс, дахин дуудлага; онош харахгүй / Appointments, billing, recall; no diagnoses |
| radiologist | Зөвхөн рентген / X-ray only |
| sysadmin | Хэрэглэгч, салбар, аудит; өвчтөний мэдээлэлгүй / Users, branches, audit; no patient data |

## Олон салбар / Multiple branches

Нэг төв локал сервер, нэг PostgreSQL сан, бүх салбарт нэг өвчтөний дугаар. Энгийн "modular monolith", микросервисгүй.
One central local server, one PostgreSQL database, one patient ID across branches. A simple modular monolith, no microservices.

## Нууцлалын зарчим / Privacy rules

- Өвчтөний мэдээлэл үүлэнд хадгалахгүй. `booking_inbox` зөвхөн нэр, утас, цаг. / No patient records in the cloud. `booking_inbox` holds only name, phone and time.
- SMS-д онош, эмчилгээний нэр бичихгүй. / SMS text never includes diagnoses or treatment names.
- Нууц түлхүүрийг (service_role, JWT, QPay, SMS) кодонд биш `.env`-д. / Secrets go in `.env`, never in code.
- Бүх өөрчлөлт `audit_log`-д бичигдэнэ. / Every change is written to `audit_log`.

## Хөгжүүлэлтийн дараалал / Next stages

1. Прототипийг Supabase-тэй холбох, компонентуудад хуваах, жинхэнэ нэвтрэлт / Connect to Supabase, split into components, real login
2. Гажиг заслын хуваан төлөлт / Orthodontic payment plans
3. Бараа материал, маягт хэвлэлт / Inventory and printable forms
4. Байршуулалт, аюулгүй байдал (порт хаах, VPN ACL, нөөцлөлт) / Deployment hardening (closed ports, VPN ACL, backups)
5. RLS-ийн тест / Row-level security tests
