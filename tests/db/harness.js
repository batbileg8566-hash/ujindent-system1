/* Туршилтын өгөгдлийн сан: PGlite (WASM PostgreSQL) дээр migration-уудыг ажиллуулна.
   Test database: runs the migrations on PGlite (PostgreSQL in WASM). Supabase's auth.uid() is stubbed. */
import { PGlite } from "@electric-sql/pglite";
import { btree_gist } from "@electric-sql/pglite/contrib/btree_gist";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const MIG = join(__dirname, "..", "..", "supabase", "migrations");

export const U = {
  sysadmin: "00000000-0000-0000-0000-000000000001",
  manager: "00000000-0000-0000-0000-000000000002",
  head: "00000000-0000-0000-0000-000000000003",
  dentistA: "00000000-0000-0000-0000-000000000004",
  dentistB: "00000000-0000-0000-0000-000000000005",
  reception1: "00000000-0000-0000-0000-000000000006",
  reception2: "00000000-0000-0000-0000-000000000007",
  radiologist: "00000000-0000-0000-0000-000000000008",
};
export const B = { b1: "10000000-0000-0000-0000-000000000001", b2: "10000000-0000-0000-0000-000000000002" };
export const P = { p1: "20000000-0000-0000-0000-000000000001", p2: "20000000-0000-0000-0000-000000000002", p3: "20000000-0000-0000-0000-000000000003" };
export const S = { exam: "30000000-0000-0000-0000-000000000001", filling: "30000000-0000-0000-0000-000000000002" };
/* Тест үргэлж ирээдүйд ажиллана: 7-оос 13 хоногийн дараах Даваа гараг (өнгөрсөн цаг хориотой).
   Tests always run in the future: a Monday 7 to 13 days ahead (past bookings are refused). Times are Ulaanbaatar (+08). */
const ubToday = new Date(Date.now() + 8 * 3600e3);
const mon = new Date(Date.UTC(ubToday.getUTCFullYear(), ubToday.getUTCMonth(), ubToday.getUTCDate()));
mon.setUTCDate(mon.getUTCDate() + 7 + ((8 - mon.getUTCDay()) % 7));
const plus = (n) => new Date(mon.getTime() + n * 864e5).toISOString().slice(0, 10);
export const D = { mon: plus(0), sun: plus(-1), holiday: plus(3) };   // баяр: пүрэв / holiday: Thursday
export const at = (hhmm, day = D.mon) => `${day} ${hhmm}:00+08`;

export async function makeDb() {
  const db = new PGlite({ extensions: { btree_gist } });
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth; grant usage on schema auth to anon, authenticated;
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant execute on function auth.uid() to anon, authenticated;
    set timezone = 'UTC';`);
  for (const f of readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()) {
    await db.exec(readFileSync(join(MIG, f), "utf8"));
  }
  await seed(db);
  return db;
}

async function seed(db) {
  const staff = [
    [U.sysadmin, "Системийн админ", "sysadmin", []],
    [U.manager, "У. Удирдлага", "manager", [B.b1, B.b2]],
    [U.head, "А. Ахлах эмч", "head_dentist", [B.b1, B.b2]],
    [U.dentistA, "А. Эмч", "dentist", [B.b1, B.b2]],
    [U.dentistB, "Б. Эмч", "dentist", [B.b1]],
    [U.reception1, "Р. Ресепшн-1", "receptionist", [B.b1]],
    [U.reception2, "Р. Ресепшн-2", "receptionist", [B.b2]],
    [U.radiologist, "Р. Рентгенч", "radiologist", [B.b1]],
  ];
  await db.exec(`insert into branches (id, code, name) values ('${B.b1}', 'B1', 'Хан-Уул'), ('${B.b2}', 'B2', 'Салбар 2');`);
  for (const [id, name, role, brs] of staff) {
    await db.exec(`insert into profiles (id, full_name, role) values ('${id}', '${name}', '${role}');`);
    for (const b of brs) await db.exec(`insert into staff_branches (profile_id, branch_id) values ('${id}', '${b}');`);
  }
  for (const d of [U.head, U.dentistA, U.dentistB]) {
    for (const b of [B.b1, B.b2]) for (let w = 0; w < 7; w++)
      await db.exec(`insert into dentist_schedules (dentist_id, branch_id, weekday, start_time, end_time) values ('${d}', '${b}', ${w}, '09:00', '20:00');`);
  }
  await db.exec(`
    insert into holidays (day, name) values ('${D.holiday}', 'Баяр');
    insert into patients (id, full_name, date_of_birth, phone) values
      ('${P.p1}', 'Ж. Өвчтөн-1', '1989-04-12', '99000001'),
      ('${P.p2}', 'Ж. Өвчтөн-2', '1996-11-03', '99000002'),
      ('${P.p3}', 'Ж. Өвчтөн-3', '2015-06-21', '99000002');
    insert into patient_clinical (patient_id, allergies) values ('${P.p1}', '{Пенициллин}'), ('${P.p2}', '{}');
    insert into services (id, code, name) values ('${S.exam}', '10-01', 'Үзлэг'), ('${S.filling}', '10-08', 'Ломбо');
    insert into service_prices (service_id, price, valid_from) values ('${S.exam}', 10000, '2026-01-01'), ('${S.filling}', 60000, '2026-01-01');
    -- А. Эмч Өвчтөн-1-ийг эмчилдэг / Dentist A treats patient 1
    insert into appointments (id, branch_id, patient_id, dentist_id, starts_at, ends_at)
      values ('40000000-0000-0000-0000-000000000001', '${B.b1}', '${P.p1}', '${U.dentistA}', '${at("10:00")}', '${at("11:00")}');
    insert into visits (id, branch_id, patient_id, dentist_id, appointment_id)
      values ('50000000-0000-0000-0000-000000000001', '${B.b1}', '${P.p1}', '${U.dentistA}', '40000000-0000-0000-0000-000000000001');
    insert into medical_records (id, visit_id, patient_id, dentist_id, branch_id, tooth, diagnosis, status, signed_at)
      values ('60000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001', '${P.p1}', '${U.dentistA}', '${B.b1}', '26', 'K04.0 Пульпит', 'signed', now());
    insert into xray_images (patient_id, branch_id, modality, ordered_by) values ('${P.p1}', '${B.b1}', 'PX', '${U.dentistA}');
    -- Үзлэггүй цаг: цуцлах, сэргээх тестэд / An appointment with no visit, for cancel and reactivate tests
    insert into appointments (id, branch_id, patient_id, dentist_id, starts_at, ends_at)
      values ('40000000-0000-0000-0000-000000000003', '${B.b1}', '${P.p3}', '${U.dentistB}', '${at("10:00")}', '${at("10:30")}');
    -- Б салбарын цаг / An appointment at branch 2
    insert into appointments (branch_id, patient_id, dentist_id, starts_at, ends_at)
      values ('${B.b2}', '${P.p2}', '${U.dentistA}', '${at("15:00")}', '${at("15:30")}');
  `);
}

/* Нэг тест = нэг гүйлгээ, төгсгөлд нь буцаана. / One test = one transaction, rolled back at the end. */
export function txn(getDb) {
  return {
    begin: () => getDb().exec("begin"),
    end: () => getDb().exec("rollback"),
  };
}

let sp = 0;
/* Хэрэглэгчийн эрхээр ажиллуулна. Алдааг буцаана, гүйлгээг эвдэхгүй.
   Runs SQL as a user. Returns { rows } or { error } without breaking the transaction. */
export async function as(db, uid, sql, params = []) {
  const name = "s" + ++sp;
  await db.exec(`savepoint ${name}`);
  try {
    await db.exec(`set local role ${uid ? "authenticated" : "anon"}`);
    await db.query(`select set_config('request.jwt.claim.sub', $1, true)`, [uid || ""]);
    const r = await db.query(sql, params);
    await db.exec(`reset role; release savepoint ${name}`);
    return { rows: r.rows };
  } catch (e) {
    await db.exec(`rollback to savepoint ${name}; reset role`);
    return { error: e };
  }
}
