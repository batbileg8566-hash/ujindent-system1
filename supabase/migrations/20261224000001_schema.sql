-- Үжин Дент: өгөгдлийн сангийн схем, v1 (docs/REQUIREMENTS.md)
-- Ujin Dent database schema, v1. Supabase (PostgreSQL 15+). auth.uid() comes from Supabase Auth.
-- Энэ файлд нууц түлхүүр, бодит өгөгдөл байхгүй. / No secrets or real data in this file.

create extension if not exists btree_gist;

-- ───────────── Эрх, салбар / Roles and branches ─────────────
create type user_role as enum ('sysadmin', 'manager', 'head_dentist', 'dentist', 'receptionist', 'radiologist');

create table branches (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique,
  name        text not null,
  address     text,
  is_active   boolean not null default true          -- устгахгүй / never deleted
);

create table profiles (
  id          uuid primary key,                       -- = auth.users.id
  full_name   text not null,
  role        user_role not null,
  is_active   boolean not null default true,          -- ажлаас гарвал false / false when staff leave
  created_at  timestamptz not null default now()
);

create table staff_branches (
  profile_id  uuid not null references profiles(id),
  branch_id   uuid not null references branches(id),
  is_primary  boolean not null default false,
  primary key (profile_id, branch_id)
);

-- ───────────── Өвчтөн / Patients ─────────────
create sequence patient_no_seq;

create table patients (
  id              uuid primary key default gen_random_uuid(),
  patient_no      text not null unique default ('UJ-' || lpad(nextval('patient_no_seq')::text, 4, '0')),
  national_id     text unique,                        -- сонголттой (5Б) / optional
  full_name       text not null check (length(trim(full_name)) >= 2),
  date_of_birth   date check (date_of_birth <= current_date),
  phone           text check (phone ~ '^[0-9]{8}$'),  -- unique биш: гэр бүл нэг утастай / not unique
  sms_reminder    boolean not null default true,
  sms_recall      boolean not null default true,
  merged_into_id  uuid references patients(id),
  is_active       boolean not null default true,
  created_at      timestamptz not null default now(),
  check (merged_into_id is null or merged_into_id <> id)
);

-- Харшил, эрүүл мэнд: холбоо барих мэдээллээс тусад / Health data kept apart from contact details
create table patient_clinical (
  patient_id   uuid primary key references patients(id),
  allergies    text[] not null default '{}',
  conditions   text[] not null default '{}',
  medications  text,
  pregnant     boolean,
  notes        text,
  updated_at   timestamptz not null default now(),
  updated_by   uuid references profiles(id)
);

-- Дахин дуудлагын хугацааг эмч өвчтөн бүрт тохируулна (9В)
create table patient_recall (
  patient_id       uuid primary key references patients(id),
  interval_months  smallint not null check (interval_months between 1 and 36),
  set_by           uuid not null references profiles(id),
  set_at           timestamptz not null default now()
);

-- Зөвшөөрөл (4-р үе шатанд таблетаас бичнэ) / Consents, written by the tablet in stage 4
create table patient_consents (
  id                 uuid primary key default gen_random_uuid(),
  patient_id         uuid not null references patients(id),
  consent_version    text not null,
  data_consent       boolean not null check (data_consent),
  treatment_consent  boolean not null check (treatment_consent),
  guardian_name      text,                            -- 16-аас доош (8А) / under 16
  signature_path     text not null,                   -- хаалттай Storage / private storage
  signed_at          timestamptz not null default now()
);

-- ───────────── Үйлчилгээ, үнэ / Services and prices ─────────────
create table services (
  id         uuid primary key default gen_random_uuid(),
  code       text not null unique,
  name       text not null,
  is_active  boolean not null default true
);

-- Үнийн түүх (7А): шинэ үнэ = шинэ мөр / Price history: a new price is a new row
create table service_prices (
  id          uuid primary key default gen_random_uuid(),
  service_id  uuid not null references services(id),
  price       numeric(12,0) not null check (price >= 0),
  valid_from  timestamptz not null default now(),
  set_by      uuid references profiles(id),
  unique (service_id, valid_from)
);

create view current_service_prices with (security_invoker = true) as
  select distinct on (service_id) service_id, price, valid_from
  from service_prices where valid_from <= now()
  order by service_id, valid_from desc;

-- ───────────── Хуваарь / Schedules ─────────────
-- weekday: 0 = Ням / Sunday … 6 = Бямба / Saturday (extract(dow))
create table dentist_schedules (
  id          uuid primary key default gen_random_uuid(),
  dentist_id  uuid not null references profiles(id),
  branch_id   uuid not null references branches(id),
  weekday     smallint not null check (weekday between 0 and 6),
  start_time  time not null,
  end_time    time not null,
  check (start_time < end_time)
);

-- Эмнэлгийн ажлын цаг: салбар, гарагаар, админ засна (эзэмшигч, 2026-12-26)
-- Clinic opening hours per branch and weekday, edited by the system admin
create table clinic_hours (
  branch_id  uuid not null references branches(id),
  weekday    smallint not null check (weekday between 0 and 6),
  opens      time not null,
  closes     time not null,
  primary key (branch_id, weekday),
  check (opens < closes)
);

create table holidays (
  day   date primary key,
  name  text not null
);

-- ───────────── Цаг захиалга / Appointments ─────────────
create table appointments (
  id          uuid primary key default gen_random_uuid(),
  branch_id   uuid not null references branches(id),
  patient_id  uuid not null references patients(id),
  dentist_id  uuid not null references profiles(id),
  starts_at   timestamptz not null,
  ends_at     timestamptz not null,
  status      text not null default 'confirmed'
              check (status in ('confirmed', 'arrived', 'completed', 'cancelled', 'no_show')),
  source      text not null default 'phone' check (source in ('website', 'walk_in', 'phone')),
  type        text,
  created_by  uuid references profiles(id) default auth.uid(),
  created_at  timestamptz not null default now(),
  check (ends_at > starts_at),
  -- Эмч салбар дамнасан ч давхцахгүй / A dentist never double-booked, across branches too
  constraint appt_no_dentist_overlap exclude using gist
    (dentist_id with =, tstzrange(starts_at, ends_at) with &&)
    where (status not in ('cancelled', 'no_show')),
  -- Нэг өвчтөн давхцсан цагтай байж болохгүй (16А) / One patient, no overlapping appointments
  constraint appt_no_patient_overlap exclude using gist
    (patient_id with =, tstzrange(starts_at, ends_at) with &&)
    where (status not in ('cancelled', 'no_show'))
);
create index appointments_branch_time on appointments (branch_id, starts_at);

-- ───────────── Вэб хүсэлт / Website requests ─────────────
create table booking_requests (
  id              uuid primary key,                   -- = үүлэн id, давтан татсан ч нэг мөр / cloud id
  branch_id       uuid not null references branches(id),
  name            text not null,
  phone           text not null check (phone ~ '^[0-9]{8}$'),
  service         text,
  preferred_at    timestamptz not null,
  status          text not null default 'new'
                  check (status in ('new', 'contacted', 'converted', 'rejected', 'duplicate')),
  appointment_id  uuid references appointments(id),
  received_at     timestamptz not null default now()
);
-- Ижил утас, нэр, цагтай нээлттэй хүсэлт нэг л / One open request per phone, name and time
create unique index booking_requests_open_unique
  on booking_requests (phone, lower(name), preferred_at) where status in ('new', 'contacted');

-- ───────────── Үзлэг / Visits (тусдаа, тогтвортой ID) ─────────────
create table visits (
  id              uuid primary key default gen_random_uuid(),
  branch_id       uuid not null references branches(id),
  patient_id      uuid not null references patients(id),
  dentist_id      uuid not null references profiles(id),
  appointment_id  uuid unique references appointments(id),   -- шууд ирсэн бол null / null for walk-ins
  status          text not null default 'open' check (status in ('open', 'signed')),
  started_at      timestamptz not null default now(),
  signed_at       timestamptz,
  check ((status = 'signed') = (signed_at is not null))
);

create table medical_records (
  id          uuid primary key default gen_random_uuid(),
  visit_id    uuid not null references visits(id),
  patient_id  uuid not null references patients(id),
  dentist_id  uuid not null references profiles(id) default auth.uid(),
  branch_id   uuid not null references branches(id),
  tooth       text check (tooth ~ '^([1-4][1-8]|[5-8][1-5])$'),     -- FDI
  surfaces    text[] not null default '{}',
  condition   text,
  diagnosis   text not null,
  note        text,
  status      text not null default 'draft' check (status in ('draft', 'signed')),
  signed_at   timestamptz,
  amends_id   uuid references medical_records(id),     -- засвар = шинэ мөр / a correction is a new row
  amend_reason text check (amend_reason is null or length(trim(amend_reason)) >= 3),
  is_active   boolean not null default true,           -- устгахгүй / never deleted
  created_at  timestamptz not null default now(),
  check ((amends_id is null) = (amend_reason is null))   -- засвар бүр шалтгаантай / every correction has a reason
);

-- Ахлах эмчийн хяналтын тэмдэглэл (Б) / Head dentist review remarks
create table record_reviews (
  id           uuid primary key default gen_random_uuid(),
  record_id    uuid not null references medical_records(id),
  reviewer_id  uuid not null references profiles(id) default auth.uid(),
  remark       text not null check (length(trim(remark)) > 0),
  created_at   timestamptz not null default now()
);

-- ───────────── Рентген / X-ray ─────────────
create table xray_images (
  id            uuid primary key default gen_random_uuid(),
  patient_id    uuid not null references patients(id),
  branch_id     uuid not null references branches(id),
  visit_id      uuid references visits(id),
  tooth         text check (tooth ~ '^([1-4][1-8]|[5-8][1-5])$'),
  modality      text not null check (modality in ('IO', 'PX', 'CBCT')),
  status        text not null default 'ordered' check (status in ('ordered', 'captured', 'reported')),
  ordered_by    uuid not null references profiles(id) default auth.uid(),
  assigned_to   uuid references profiles(id),
  storage_path  text,
  sha256        text check (sha256 ~ '^[0-9a-f]{64}$'),   -- файлын бүрэн бүтэн байдал / file integrity
  captured_at   timestamptz,
  created_at    timestamptz not null default now(),
  check (status = 'ordered' or (storage_path is not null and sha256 is not null and captured_at is not null))
);

-- ───────────── Нэхэмжлэх, төлбөр / Invoices and payments ─────────────
create table invoices (
  id            uuid primary key default gen_random_uuid(),
  visit_id      uuid not null unique references visits(id),   -- нэг үзлэгт нэг / one per visit
  branch_id     uuid not null references branches(id),
  patient_id    uuid not null references patients(id),
  total_amount  numeric(12,0) not null default 0,              -- trigger
  paid_amount   numeric(12,0) not null default 0,              -- trigger
  status        text not null default 'unpaid' check (status in ('unpaid', 'partial', 'paid', 'cancelled')),
  created_by    uuid references profiles(id) default auth.uid(),
  created_at    timestamptz not null default now()
);

create table invoice_items (
  id          uuid primary key default gen_random_uuid(),
  invoice_id  uuid not null references invoices(id),
  service_id  uuid not null references services(id),
  tooth       text check (tooth ~ '^([1-4][1-8]|[5-8][1-5])$'),
  price       numeric(12,0) not null check (price >= 0)       -- тухайн үеийн үнэ / price at that time
);

create table payments (
  id               uuid primary key default gen_random_uuid(),
  invoice_id       uuid not null references invoices(id),
  branch_id        uuid not null references branches(id),
  method           text not null check (method in ('qpay', 'cash', 'pos')),
  amount           numeric(12,0) not null check (amount > 0),
  status           text not null default 'pending'
                   check (status in ('pending', 'confirmed', 'failed', 'expired', 'refunded')),
  provider_ref     text unique,                    -- QPay-ийн гүйлгээ / QPay transaction
  idempotency_key  uuid not null unique,           -- давтан хүсэлт давхардахгүй / repeated requests
  received_by      uuid references profiles(id) default auth.uid(),
  confirmed_at     timestamptz,
  ebarimt_status   text not null default 'none' check (ebarimt_status in ('none', 'pending', 'issued', 'failed')),
  ebarimt_id       text,                           -- төлбөр бүрт (6Б) / one per payment
  created_at       timestamptz not null default now()
);
create unique index payments_one_open_qpay on payments (invoice_id) where method = 'qpay' and status = 'pending';

-- ───────────── SMS ─────────────
create table sms_log (
  id          uuid primary key default gen_random_uuid(),
  patient_id  uuid not null references patients(id),
  kind        text not null check (kind in ('reminder', 'recall')),
  sent_at     timestamptz not null default now()
  -- текст хадгалахгүй: онош, эмчилгээний нэр SMS-д орохгүй / message text not stored
);

-- ───────────── Аудит / Audit ─────────────
create table audit_log (
  id          bigint generated always as identity primary key,
  at          timestamptz not null default now(),
  actor       uuid,
  action      text not null check (action in ('INSERT', 'UPDATE', 'DELETE', 'READ')),
  table_name  text not null,
  row_id      uuid,
  row_key     jsonb not null,                    -- мөрийн бүрэн түлхүүр / the row's full key (e.g. branch + weekday)
  detail      jsonb
);
create index audit_log_row on audit_log (table_name, row_id);
