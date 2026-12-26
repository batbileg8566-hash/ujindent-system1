-- Үжин Дент: бизнесийн дүрэм (trigger, функц) / Business rules (triggers, functions)

-- ───────────── Туслах функц / Helpers ─────────────
create function my_role() returns user_role
language sql stable security definer set search_path = public as $$
  select role from profiles where id = auth.uid() and is_active
$$;

create function my_branches() returns setof uuid
language sql stable security definer set search_path = public as $$
  select s.branch_id from staff_branches s join profiles p on p.id = s.profile_id
  where s.profile_id = auth.uid() and p.is_active
$$;

-- Эмч энэ өвчтөнийг эмчилдэг эсэх / Does the current dentist treat this patient
create function treats(p uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from appointments a where a.patient_id = p and a.dentist_id = auth.uid() and a.status <> 'cancelled')
      or exists (select 1 from visits v where v.patient_id = p and v.dentist_id = auth.uid())
$$;

create function local_time(t timestamptz) returns timestamp
language sql immutable as $$ select t at time zone 'Asia/Ulaanbaatar' $$;

-- ───────────── Аудит / Audit ─────────────
create function audit_row() returns trigger
language plpgsql security definer set search_path = public as $$
declare r jsonb;
begin
  r := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  insert into audit_log (actor, action, table_name, row_id, detail)
  values (auth.uid(), tg_op, tg_table_name, (r->>'id')::uuid,
          case when tg_op = 'UPDATE' then jsonb_build_object('old', to_jsonb(old), 'new', to_jsonb(new)) else r end);
  return null;
end $$;

create function audit_read(t text, row_id uuid) returns void
language sql security definer set search_path = public as $$
  insert into audit_log (actor, action, table_name, row_id) values (auth.uid(), 'READ', t, row_id)
$$;

create function audit_log_immutable() returns trigger language plpgsql as $$
begin raise exception 'audit_log is append-only'; end $$;
create trigger audit_log_no_change before update or delete on audit_log
  for each row execute function audit_log_immutable();

do $$ declare t text; begin
  foreach t in array array['profiles','staff_branches','patients','patient_clinical','patient_recall','patient_consents',
                           'service_prices','dentist_schedules','clinic_hours','appointments','visits','medical_records','record_reviews',
                           'xray_images','invoices','invoice_items','payments'] loop
    execute format('create trigger %I after insert or update or delete on %I for each row execute function audit_row()', t || '_audit', t);
  end loop;
end $$;

-- Устгах хориотой / No deletes (идэвхгүй болгоно / deactivate instead)
create function no_delete() returns trigger language plpgsql as $$
begin raise exception '% rows are never deleted; deactivate instead', tg_table_name; end $$;
do $$ declare t text; begin
  foreach t in array array['branches','profiles','patients','patient_clinical','patient_consents','services','service_prices',
                           'appointments','visits','medical_records','record_reviews','xray_images','invoices','invoice_items','payments','sms_log'] loop
    execute format('create trigger %I before delete on %I for each row execute function no_delete()', t || '_no_delete', t);
  end loop;
end $$;

-- ───────────── Өвчтөн нэгтгэх, идэвхгүй болгох: удирдлага / Merge, deactivate: manager ─────────────
-- Ажилтан: админ өөрийгөө идэвхгүй болгохгүй, эрхээ солихгүй; сүүлчийн идэвхтэй админыг хадгална (эзэмшигч, 2026-12-26)
-- Staff: the admin can't deactivate or re-role themselves, and the last active admin stays
create function profiles_guard() returns trigger language plpgsql as $$
begin
  if current_user = 'authenticated' and new.id = auth.uid()
     and (new.role <> old.role or new.is_active <> old.is_active) then
    raise exception 'cannot change your own role or deactivate yourself';
  end if;
  if old.role = 'sysadmin' and old.is_active and (new.role <> 'sysadmin' or not new.is_active)
     and not exists (select 1 from profiles where role = 'sysadmin' and is_active and id <> old.id) then
    raise exception 'the last active system admin must stay';
  end if;
  return new;
end $$;
create trigger profiles_guard before update on profiles for each row execute function profiles_guard();

create function patients_guard() returns trigger language plpgsql as $$
begin
  if (new.is_active is distinct from old.is_active or new.merged_into_id is distinct from old.merged_into_id)
     and current_user = 'authenticated' and coalesce(my_role()::text, '') <> 'manager' then
    raise exception 'only a manager can merge or deactivate patients';
  end if;
  return new;
end $$;
create trigger patients_guard before update on patients for each row execute function patients_guard();

-- ───────────── Цаг / Appointments ─────────────
create function appointments_check() returns trigger
language plpgsql security definer set search_path = public as $$
declare ls timestamp := local_time(new.starts_at); le timestamp := local_time(new.ends_at);
begin
  if new.status in ('cancelled', 'no_show') then return new; end if;
  if tg_op = 'UPDATE' and new.starts_at = old.starts_at and new.ends_at = old.ends_at
     and new.dentist_id = old.dentist_id and new.branch_id = old.branch_id then
    return new;
  end if;
  if ls::date <> le::date then raise exception 'appointment must start and end on the same day'; end if;
  if not exists (select 1 from profiles where id = new.dentist_id and is_active and role in ('dentist', 'head_dentist')) then
    raise exception 'not an active dentist';
  end if;
  if not exists (select 1 from staff_branches where profile_id = new.dentist_id and branch_id = new.branch_id) then
    raise exception 'dentist does not work at this branch';
  end if;
  if exists (select 1 from holidays where day = ls::date) then
    raise exception 'clinic closed on this holiday';
  end if;
  if not exists (select 1 from clinic_hours h
                 where h.branch_id = new.branch_id and h.weekday = extract(dow from ls)
                   and h.opens <= ls::time and le::time <= h.closes) then
    raise exception 'outside clinic opening hours';
  end if;
  if not exists (select 1 from dentist_schedules s
                 where s.dentist_id = new.dentist_id and s.branch_id = new.branch_id
                   and s.weekday = extract(dow from ls) and s.start_time <= ls::time and le::time <= s.end_time) then
    raise exception 'outside the dentist''s schedule';
  end if;
  return new;
end $$;
create trigger appointments_check before insert or update on appointments
  for each row execute function appointments_check();

-- Шинэ салбарт анхны ажлын цаг: Да–Ба 9–18, Бя–Ня 10–17 (эзэмшигч, 2026-12-26)
-- New branches start with the posted hours: Mon–Fri 9–18, Sat–Sun 10–17
create function branches_default_hours() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into clinic_hours (branch_id, weekday, opens, closes)
  select new.id, w, case when w in (0, 6) then time '10:00' else time '09:00' end,
                    case when w in (0, 6) then time '17:00' else time '18:00' end
  from generate_series(0, 6) w;
  return new;
end $$;
create trigger branches_default_hours after insert on branches
  for each row execute function branches_default_hours();

-- Удирдлага зөвхөн цуцална / A manager can only cancel
create function appointments_manager_guard() returns trigger language plpgsql as $$
begin
  if current_user = 'authenticated' and my_role() = 'manager'
     and (new.status <> 'cancelled' or (to_jsonb(new) - 'status') <> (to_jsonb(old) - 'status')) then
    raise exception 'a manager can only cancel appointments';
  end if;
  return new;
end $$;
create trigger appointments_manager_guard before update on appointments
  for each row execute function appointments_manager_guard();

-- ───────────── Үзлэг / Visits ─────────────
create function visits_check() returns trigger language plpgsql security definer set search_path = public as $$
declare a appointments;
begin
  if new.appointment_id is not null then
    select * into a from appointments where id = new.appointment_id;
    if a.patient_id <> new.patient_id or a.dentist_id <> new.dentist_id then
      raise exception 'visit must match its appointment''s patient and dentist';
    end if;
  end if;
  if tg_op = 'UPDATE' and old.status = 'signed' and to_jsonb(new) <> to_jsonb(old) then
    raise exception 'a signed visit cannot change';
  end if;
  return new;
end $$;
create trigger visits_check before insert or update on visits for each row execute function visits_check();

-- Баталгаажсан тэмдэглэл өөрчлөгдөхгүй / Signed notes never change
create function records_check() returns trigger language plpgsql security definer set search_path = public as $$
declare v visits;
begin
  if tg_op = 'UPDATE' and old.status = 'signed' then raise exception 'a signed record cannot change; add an amendment'; end if;
  select * into v from visits where id = new.visit_id;
  if v.patient_id <> new.patient_id or v.branch_id <> new.branch_id then raise exception 'record must match its visit'; end if;
  if tg_op = 'INSERT' and v.status = 'signed' and new.amends_id is null then raise exception 'visit already signed'; end if;
  if new.amends_id is not null and not exists (select 1 from medical_records where id = new.amends_id and status = 'signed' and patient_id = new.patient_id) then
    raise exception 'an amendment must point to a signed record of the same patient';
  end if;
  return new;
end $$;
create trigger records_check before insert or update on medical_records for each row execute function records_check();

-- Үзлэг баталгаажуулж нэхэмжлэх үүсгэх. Давтан дуудсан ч нэг нэхэмжлэх.
-- Sign a visit and create its invoice. Calling it twice still gives one invoice.
-- items: [{"service_id": "...", "tooth": "26"}, ...]
create function sign_visit(p_visit uuid, items jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare v visits; inv uuid; it jsonb;
begin
  select * into v from visits where id = p_visit for update;
  if v.id is null or v.dentist_id <> auth.uid() then raise exception 'not your visit'; end if;
  select id into inv from invoices where visit_id = p_visit;
  if inv is not null then return inv; end if;
  if jsonb_array_length(items) = 0 then raise exception 'an invoice needs at least one service'; end if;
  update medical_records set status = 'signed', signed_at = now() where visit_id = p_visit and status = 'draft' and is_active;
  update visits set status = 'signed', signed_at = now() where id = p_visit;
  if v.appointment_id is not null then update appointments set status = 'completed' where id = v.appointment_id; end if;
  insert into invoices (visit_id, branch_id, patient_id, created_by) values (p_visit, v.branch_id, v.patient_id, auth.uid()) returning id into inv;
  for it in select * from jsonb_array_elements(items) loop
    insert into invoice_items (invoice_id, service_id, tooth, price)
    select inv, (it->>'service_id')::uuid, it->>'tooth', c.price
    from current_service_prices c where c.service_id = (it->>'service_id')::uuid;
    if not found then raise exception 'service has no price'; end if;
  end loop;
  return inv;
end $$;

-- ───────────── Нэхэмжлэх / Invoices ─────────────
create function refresh_invoice(p uuid) returns void
language plpgsql security definer set search_path = public as $$
declare t numeric; pd numeric; st text;
begin
  select coalesce(sum(price), 0) into t from invoice_items where invoice_id = p;
  select coalesce(sum(amount), 0) into pd from payments where invoice_id = p and status = 'confirmed';
  select status into st from invoices where id = p;
  if st <> 'cancelled' then
    st := case when pd >= t and t > 0 then 'paid' when pd > 0 then 'partial' else 'unpaid' end;
  end if;
  perform set_config('app.invoice_refresh', 'on', true);
  update invoices set total_amount = t, paid_amount = pd, status = st where id = p;
  perform set_config('app.invoice_refresh', 'off', true);
end $$;

-- Нийт, төлсөн дүн, төлөвийг гараар солихгүй. Цуцлах: удирдлага, төлбөргүй үед.
-- Totals and status are never set by hand. Cancelling: a manager, with no confirmed payments.
create function invoices_guard() returns trigger language plpgsql as $$
begin
  if coalesce(current_setting('app.invoice_refresh', true), 'off') = 'on' then return new; end if;
  if new.total_amount <> old.total_amount or new.paid_amount <> old.paid_amount
     or new.visit_id <> old.visit_id or new.patient_id <> old.patient_id or new.branch_id <> old.branch_id then
    raise exception 'invoice totals are computed, not edited';
  end if;
  if new.status <> old.status then
    if new.status <> 'cancelled' or coalesce(my_role()::text, '') <> 'manager' then
      raise exception 'only a manager can cancel an invoice';
    end if;
    if exists (select 1 from payments where invoice_id = new.id and status = 'confirmed') then
      raise exception 'refund the payments before cancelling';
    end if;
  end if;
  return new;
end $$;
create trigger invoices_guard before update on invoices for each row execute function invoices_guard();

-- Төлбөр эхэлсэн нэхэмжлэхийн мөр түгжигдэнэ / Lines lock once payment starts
create function invoice_items_guard() returns trigger language plpgsql security definer set search_path = public as $$
declare inv uuid := coalesce(new.invoice_id, old.invoice_id);
begin
  if exists (select 1 from payments where invoice_id = inv and status in ('pending', 'confirmed', 'refunded')) then
    raise exception 'invoice lines are locked once payment has started';
  end if;
  return coalesce(new, old);
end $$;
create trigger invoice_items_guard before insert or update on invoice_items for each row execute function invoice_items_guard();

create function invoice_items_refresh() returns trigger language plpgsql security definer set search_path = public as $$
begin perform refresh_invoice(coalesce(new.invoice_id, old.invoice_id)); return null; end $$;
create trigger invoice_items_refresh after insert or update on invoice_items for each row execute function invoice_items_refresh();

-- ───────────── Төлбөр / Payments ─────────────
create function payments_check() returns trigger language plpgsql security definer set search_path = public as $$
declare inv invoices; open_sum numeric;
begin
  select * into inv from invoices where id = new.invoice_id for update;
  if tg_op = 'INSERT' then
    if inv.status = 'cancelled' then raise exception 'invoice is cancelled'; end if;
    new.branch_id := inv.branch_id;
    select coalesce(sum(amount), 0) into open_sum from payments where invoice_id = inv.id and status in ('pending', 'confirmed');
    if new.amount > inv.total_amount - open_sum then raise exception 'amount is above the balance'; end if;
    if new.method in ('cash', 'pos') then new.status := 'confirmed'; else new.status := 'pending'; end if;
  else
    if new.amount <> old.amount or new.invoice_id <> old.invoice_id or new.method <> old.method then
      raise exception 'a payment''s amount, invoice and method never change';
    end if;
    if new.status <> old.status then
      if old.status = 'confirmed' and new.status = 'refunded' then
        if current_user = 'authenticated' and coalesce(my_role()::text, '') <> 'manager' then
          raise exception 'only a manager can refund';
        end if;
      elsif old.status = 'pending' and new.status in ('confirmed', 'failed', 'expired') then
        if current_user = 'authenticated' then raise exception 'online payments are confirmed by the payment worker'; end if;
      else
        raise exception 'payment status cannot go from % to %', old.status, new.status;
      end if;
    end if;
  end if;
  if new.status = 'confirmed' and new.confirmed_at is null then
    new.confirmed_at := now();
    new.ebarimt_status := 'pending';                   -- И-Баримт төлбөр бүрт (6Б) / one receipt per payment
  end if;
  return new;
end $$;
create trigger payments_check before insert or update on payments for each row execute function payments_check();

create function payments_refresh() returns trigger language plpgsql security definer set search_path = public as $$
begin perform refresh_invoice(new.invoice_id); return null; end $$;
create trigger payments_refresh after insert or update on payments for each row execute function payments_refresh();

-- ───────────── SMS ─────────────
create function sms_check() returns trigger language plpgsql security definer set search_path = public as $$
declare p patients;
begin
  select * into p from patients where id = new.patient_id;
  if (new.kind = 'recall' and not p.sms_recall) or (new.kind = 'reminder' and not p.sms_reminder) then
    raise exception 'patient opted out of this message';
  end if;
  if new.kind = 'recall' and exists (select 1 from sms_log where patient_id = new.patient_id and kind = 'recall'
                                     and sent_at > new.sent_at - interval '30 days') then
    raise exception 'at most one recall per 30 days';
  end if;
  return new;
end $$;
create trigger sms_check before insert on sms_log for each row execute function sms_check();

-- ───────────── Эмзэг мэдээлэл унших: аудиттай / Reading sensitive data, audited ─────────────
create function can_read_clinical(p uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select case my_role()
    when 'manager' then true
    when 'head_dentist' then true
    when 'dentist' then treats(p)
    else false end
$$;

create function read_patient_clinical(p uuid) returns setof patient_clinical
language plpgsql security definer set search_path = public as $$
begin
  if not (can_read_clinical(p)
          or (my_role() = 'radiologist' and exists (select 1 from xray_images x where x.patient_id = p
              and (x.assigned_to = auth.uid() or (x.status = 'ordered' and x.branch_id in (select my_branches())))))) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  perform audit_read('patient_clinical', p);
  return query select * from patient_clinical where patient_id = p;
end $$;

create function read_medical_records(p uuid) returns setof medical_records
language plpgsql security definer set search_path = public as $$
begin
  if not can_read_clinical(p) then raise exception 'not allowed' using errcode = '42501'; end if;
  perform audit_read('medical_records', p);
  return query select * from medical_records where patient_id = p and is_active order by created_at;
end $$;

create function read_xrays(p uuid) returns setof xray_images
language plpgsql security definer set search_path = public as $$
begin
  if not can_read_clinical(p) then raise exception 'not allowed' using errcode = '42501'; end if;
  perform audit_read('xray_images', p);
  return query select * from xray_images where patient_id = p order by created_at;
end $$;

-- Рентгенчийн ажлын жагсаалт: нэр, төрсөн огноо, утасгүй / Radiologist worklist: name and birth date, no phone
create function radiology_worklist() returns table (xray_id uuid, patient_no text, full_name text, date_of_birth date,
                                                    tooth text, modality text, status text, branch_id uuid)
language plpgsql security definer set search_path = public as $$
begin
  if my_role() is distinct from 'radiologist' then raise exception 'not allowed' using errcode = '42501'; end if;
  return query select x.id, p.patient_no, p.full_name, p.date_of_birth, x.tooth, x.modality, x.status, x.branch_id
    from xray_images x join patients p on p.id = x.patient_id
    where x.assigned_to = auth.uid() or (x.status = 'ordered' and x.branch_id in (select my_branches()));
end $$;
