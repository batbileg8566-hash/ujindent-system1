-- Үжин Дент: хандалтын эрх (RLS), docs/REQUIREMENTS.md 3-р хэсэг
-- Access rules per role (section 3). Hiding menus in the app is only for convenience; these rules decide.
-- Онош, харшил, рентгенийг read_* функцээр уншиж, уншилт бүр audit_log-д бичигдэнэ.
-- Diagnoses, allergies and X-rays are read through read_* functions, and every read is written to audit_log.

do $$ declare t text; begin
  foreach t in array array['branches','profiles','staff_branches','patients','patient_clinical','patient_recall','patient_consents',
                           'services','service_prices','dentist_schedules','clinic_hours','holidays','appointments','booking_requests','visits',
                           'medical_records','record_reviews','xray_images','invoices','invoice_items','payments','sms_log','audit_log'] loop
    execute format('alter table %I enable row level security', t);
  end loop;
end $$;

revoke all on all tables in schema public from anon, authenticated;
revoke all on all functions in schema public from anon, authenticated, public;
grant usage on schema public to authenticated;
grant select, insert, update on all tables in schema public to authenticated;   -- DELETE хэнд ч үгүй / no deletes
grant usage on sequence patient_no_seq to authenticated;
grant execute on function my_role(), my_branches(), treats(uuid), treats_here(uuid), in_my_branches(uuid), local_time(timestamptz), can_read_clinical(uuid),
  sign_visit(uuid, jsonb), amend_record(uuid, text, text, text), save_patient_clinical(uuid, text[], text[], text, boolean, text),
  read_patient_clinical(uuid), read_medical_records(uuid), read_xrays(uuid), radiology_worklist(), audit_events(timestamptz)
  to authenticated;
-- Trigger функцүүд эзэмшигчийн эрхээр ажиллана / Trigger functions run as their owner
revoke update, insert on audit_log from authenticated;

-- Туслах / Shortcuts
create function has_role(variadic r user_role[]) returns boolean
language sql stable security definer set search_path = public as $$ select my_role() = any(r) $$;
grant execute on function has_role(user_role[]) to authenticated;

-- ───────────── Салбар, ажилтан / Branches, staff ─────────────
create policy branches_read on branches for select to authenticated using (true);
create policy branches_write on branches for insert to authenticated with check (has_role('sysadmin'));
create policy branches_update on branches for update to authenticated using (has_role('sysadmin'));

create policy profiles_read on profiles for select to authenticated using (true);          -- нэр, эрх л / names and roles only
create policy profiles_write on profiles for insert to authenticated with check (has_role('sysadmin'));
create policy profiles_update on profiles for update to authenticated using (has_role('sysadmin'));

create policy staff_branches_read on staff_branches for select to authenticated
  using (profile_id = auth.uid() or has_role('sysadmin', 'manager', 'head_dentist', 'receptionist'));
create policy staff_branches_write on staff_branches for insert to authenticated with check (has_role('sysadmin'));
create policy staff_branches_update on staff_branches for update to authenticated using (has_role('sysadmin'));

-- ───────────── Өвчтөн / Patients ─────────────
-- Рентгенч, админ шууд уншихгүй: рентгенч radiology_worklist()-ээр нэр, төрсөн огноо л харна.
-- Radiologist and sysadmin get no direct access; the radiologist sees name and birth date through radiology_worklist().
create policy patients_read on patients for select to authenticated
  using (has_role('manager', 'head_dentist', 'dentist', 'receptionist'));
create policy patients_insert on patients for insert to authenticated
  with check (has_role('manager', 'head_dentist', 'dentist', 'receptionist'));
-- Засах: ресепшн өөрийн салбарын өвчтөн, эмч ба ахлах эмч эмчилж буй өвчтөнөө (эзэмшигч, 2026-12-31).
-- Удирдлага нэгтгэх, идэвхгүй болгоход л орно; бусад баганыг patients_guard хаана.
-- Editing: a receptionist for patients of their branches, a dentist or head dentist for patients they treat.
-- The manager gets in only to merge or deactivate; patients_guard blocks every other column.
create policy patients_update on patients for update to authenticated
  using (has_role('manager') or (has_role('receptionist') and in_my_branches(id))
         or (has_role('dentist', 'head_dentist') and treats_here(id)));

-- Харшил: зөвхөн read_patient_clinical()-ээр уншиж, save_patient_clinical()-ээр бичнэ. Шууд хандах бодлого байхгүй.
-- Allergies: read only through read_patient_clinical(), written only through save_patient_clinical(). No direct policies.

create policy recall_read on patient_recall for select to authenticated
  using (has_role('manager', 'head_dentist', 'dentist', 'receptionist'));
create policy recall_insert on patient_recall for insert to authenticated
  with check (set_by = auth.uid() and (has_role('head_dentist') or (has_role('dentist') and treats(patient_id))));
create policy recall_update on patient_recall for update to authenticated
  using (has_role('head_dentist') or (has_role('dentist') and treats(patient_id)))
  with check (set_by = auth.uid());

-- Зөвшөөрөл: бичих нь 4-р үе шатанд таблетын үйлчилгээгээр / Consents: written by the tablet service in stage 4
create policy consents_read on patient_consents for select to authenticated
  using (has_role('manager', 'head_dentist', 'receptionist') or (has_role('dentist') and treats(patient_id)));

-- ───────────── Тариф, хуваарь / Prices, schedules ─────────────
create policy services_read on services for select to authenticated using (my_role() is not null);
create policy services_insert on services for insert to authenticated with check (has_role('manager', 'head_dentist'));
create policy services_update on services for update to authenticated using (has_role('manager', 'head_dentist'));
create policy prices_read on service_prices for select to authenticated using (my_role() is not null);
create policy prices_insert on service_prices for insert to authenticated
  with check (has_role('manager', 'head_dentist') and set_by = auth.uid());

create policy schedules_read on dentist_schedules for select to authenticated using (my_role() is not null);
create policy schedules_insert on dentist_schedules for insert to authenticated with check (has_role('head_dentist'));
create policy schedules_update on dentist_schedules for update to authenticated using (has_role('head_dentist'));
create policy clinic_hours_read on clinic_hours for select to authenticated using (my_role() is not null);
create policy clinic_hours_update on clinic_hours for update to authenticated using (has_role('sysadmin'));
create policy holidays_read on holidays for select to authenticated using (my_role() is not null);
create policy holidays_insert on holidays for insert to authenticated with check (has_role('manager', 'head_dentist'));
create policy holidays_update on holidays for update to authenticated using (has_role('manager', 'head_dentist'));

-- ───────────── Цаг / Appointments ─────────────
create policy appt_read on appointments for select to authenticated using (
  has_role('manager', 'head_dentist')
  or (has_role('dentist') and dentist_id = auth.uid())
  or (has_role('receptionist') and branch_id in (select my_branches())));
create policy appt_insert on appointments for insert to authenticated with check (
  has_role('head_dentist')
  or (has_role('dentist') and dentist_id = auth.uid())
  or (has_role('receptionist') and branch_id in (select my_branches())));
create policy appt_update on appointments for update to authenticated using (
  has_role('manager', 'head_dentist')
  or (has_role('dentist') and dentist_id = auth.uid())
  or (has_role('receptionist') and branch_id in (select my_branches())))
with check (
  has_role('manager', 'head_dentist')
  or (has_role('dentist') and dentist_id = auth.uid())
  or (has_role('receptionist') and branch_id in (select my_branches())));

create policy requests_read on booking_requests for select to authenticated using (
  has_role('manager') or (has_role('receptionist') and branch_id in (select my_branches())));
create policy requests_update on booking_requests for update to authenticated using (
  has_role('receptionist') and branch_id in (select my_branches()));

-- ───────────── Үзлэг, тэмдэглэл / Visits, notes ─────────────
create policy visits_read on visits for select to authenticated using (
  has_role('manager', 'head_dentist')
  or (has_role('dentist') and dentist_id = auth.uid())
  or (has_role('receptionist') and branch_id in (select my_branches())));
create policy visits_insert on visits for insert to authenticated with check (
  has_role('dentist', 'head_dentist') and dentist_id = auth.uid());

-- Өөрийн ноорогийг л шууд харж засна. Бусад уншилт read_medical_records()-ээр.
-- Only own drafts are visible directly for editing. Everything else goes through read_medical_records().
create policy records_own_drafts on medical_records for select to authenticated using (
  has_role('dentist', 'head_dentist') and dentist_id = auth.uid() and status = 'draft');
create policy records_insert on medical_records for insert to authenticated with check (
  has_role('dentist', 'head_dentist') and dentist_id = auth.uid()
  and exists (select 1 from visits v where v.id = visit_id and v.dentist_id = auth.uid()));
create policy records_update on medical_records for update to authenticated using (
  has_role('dentist', 'head_dentist') and dentist_id = auth.uid() and status = 'draft');

create function is_record_author(rec uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select my_role() is not null and exists (select 1 from medical_records where id = rec and dentist_id = auth.uid())
$$;
grant execute on function is_record_author(uuid) to authenticated;
create policy reviews_read on record_reviews for select to authenticated using (
  has_role('manager', 'head_dentist') or is_record_author(record_id));
create policy reviews_insert on record_reviews for insert to authenticated with check (
  has_role('head_dentist') and reviewer_id = auth.uid());

-- ───────────── Рентген / X-ray ─────────────
create policy xray_order on xray_images for insert to authenticated with check (
  ordered_by = auth.uid() and status = 'ordered'
  and (has_role('head_dentist') or (has_role('dentist') and treats(patient_id))));
-- Рентгенч: хуваарилагдсан эсвэл салбарын хүлээгдэж буй ажил / Radiologist: assigned work or open orders in own branch
create policy xray_worklist on xray_images for select to authenticated using (
  has_role('radiologist') and (assigned_to = auth.uid() or (status = 'ordered' and branch_id in (select my_branches()))));
create policy xray_capture on xray_images for update to authenticated using (
  has_role('radiologist') and (assigned_to = auth.uid() or (status = 'ordered' and branch_id in (select my_branches()))))
with check (has_role('radiologist'));

-- ───────────── Нэхэмжлэх, төлбөр / Invoices, payments ─────────────
create policy invoices_read on invoices for select to authenticated using (
  has_role('manager')
  or (has_role('receptionist') and branch_id in (select my_branches()))
  or (has_role('dentist', 'head_dentist') and exists (select 1 from visits v where v.id = visit_id and v.dentist_id = auth.uid())));
create policy invoices_cancel on invoices for update to authenticated using (has_role('manager'));

create policy items_read on invoice_items for select to authenticated using (
  exists (select 1 from invoices i where i.id = invoice_id));      -- нэхэмжлэхийн эрхийг дагана / follows the invoice

create policy payments_read on payments for select to authenticated using (
  has_role('manager') or (has_role('receptionist') and branch_id in (select my_branches())));
create policy payments_insert on payments for insert to authenticated with check (
  has_role('receptionist') and received_by = auth.uid()
  and exists (select 1 from invoices i where i.id = invoice_id and i.branch_id in (select my_branches())));
create policy payments_refund on payments for update to authenticated using (has_role('manager'));

-- ───────────── SMS, аудит / SMS, audit ─────────────
create policy sms_read on sms_log for select to authenticated using (has_role('manager', 'receptionist'));
-- Админ эмнэлзүйн дэлгэрэнгүйг харахгүй: зөвхөн audit_events()-ээр мета мэдээлэл
-- The admin never sees clinical detail: only metadata through audit_events()
create policy audit_read on audit_log for select to authenticated using (has_role('manager'));
