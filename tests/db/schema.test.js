// @vitest-environment node
/* Өгөгдлийн сангийн дүрэм ба эрх (docs/REQUIREMENTS.md). / Database rules and access rules. */
import { describe, it, expect, beforeAll, beforeEach, afterEach } from "vitest";
import { makeDb, as, U, B, P, S, at } from "./harness.js";

let db;
beforeAll(async () => { db = await makeDb(); }, 60000);
beforeEach(() => db.exec("begin"));
afterEach(() => db.exec("rollback"));

const APPT1 = "40000000-0000-0000-0000-000000000001";
const VISIT1 = "50000000-0000-0000-0000-000000000001";
const REC1 = "60000000-0000-0000-0000-000000000001";
const book = (uid, { patient = P.p2, dentist = U.dentistB, branch = B.b1, from, to, status = "confirmed" }) =>
  as(db, uid, `insert into appointments (branch_id, patient_id, dentist_id, starts_at, ends_at, status) values ($1,$2,$3,$4,$5,$6) returning id`,
    [branch, patient, dentist, from, to, status]);
const msg = (r) => String(r.error?.message || "");
/* Супер хэрэглэгчээр ажиллуулж, алдаа гарахыг шалгана / Runs as the superuser and expects an error */
const fails = async (sql) => {
  await db.exec("savepoint f");
  try { await db.exec(sql); } catch (e) { await db.exec("rollback to savepoint f"); return e; }
  await db.exec("release savepoint f");
  throw new Error("expected an error: " + sql);
};

describe("цаг / scheduling", () => {
  it("эмчийн давхцсан цагийг татгалзана, салбар дамнасан ч / rejects dentist overlap, across branches too", async () => {
    const r = await book(U.reception2, { dentist: U.dentistA, branch: B.b2, patient: P.p2, from: at("10:30"), to: at("11:00") });
    expect(r.error?.code).toBe("23P01");
  });
  it("нэг өвчтөний давхцсан цагийг татгалзана / rejects patient overlap", async () => {
    const r = await book(U.reception1, { dentist: U.dentistB, patient: P.p1, from: at("10:30"), to: at("11:30") });
    expect(r.error?.code).toBe("23P01");
  });
  it("цуцалсан цаг давхцалд тооцогдохгүй / cancelled appointments don't block", async () => {
    await db.exec(`update appointments set status = 'cancelled' where id = '${APPT1}'`);
    const r = await book(U.reception1, { dentist: U.dentistA, patient: P.p2, from: at("10:00"), to: at("10:30") });
    expect(r.error).toBeUndefined();
  });
  it("ажлын цаг: Да–Ба 9–18, Бя–Ня 10–17 / opening hours: Mon–Fri 9–18, Sat–Sun 10–17", async () => {
    expect((await book(U.reception1, { from: at("17:30"), to: at("18:00") })).error).toBeUndefined();
    expect((await book(U.reception1, { patient: P.p3, from: at("10:00", "2027-01-03"), to: at("10:30", "2027-01-03") })).error).toBeUndefined();
  });
  it("ажлын цагаас гадуур татгалзана / rejects outside opening hours", async () => {
    expect(msg(await book(U.reception1, { from: at("17:45"), to: at("18:15") }))).toMatch(/opening hours/);
    expect(msg(await book(U.reception1, { from: at("08:30"), to: at("09:00") }))).toMatch(/opening hours/);
    expect(msg(await book(U.reception1, { patient: P.p3, from: at("09:30", "2027-01-03"), to: at("10:00", "2027-01-03") }))).toMatch(/opening hours/);
  });
  it("админ ажлын цагийг өөрчилнө, бусад өөрчлөхгүй / the admin changes opening hours, others can't", async () => {
    const upd = (uid) => as(db, uid, `update clinic_hours set closes = '20:00' where branch_id = '${B.b1}' and weekday = 1`);
    await upd(U.reception1);
    await upd(U.manager);
    expect(msg(await book(U.reception1, { from: at("19:00"), to: at("19:30") }))).toMatch(/opening hours/);
    await upd(U.sysadmin);
    expect((await book(U.reception1, { from: at("19:00"), to: at("19:30") })).error).toBeUndefined();
  });
  it("баярын өдөр татгалзана / rejects holidays", async () => {
    expect(msg(await book(U.reception1, { from: at("10:00", "2027-01-01"), to: at("10:30", "2027-01-01") }))).toMatch(/holiday/);
  });
  it("эмч ажилладаггүй салбарт татгалзана / rejects a branch the dentist doesn't work at", async () => {
    expect(msg(await book(U.reception2, { dentist: U.dentistB, branch: B.b2, from: at("12:00"), to: at("12:30") }))).toMatch(/branch/);
  });
  it("ресепшн өөр салбарт цаг авахгүй / receptionist can't book at another branch", async () => {
    const r = await book(U.reception1, { dentist: U.dentistA, branch: B.b2, from: at("12:00"), to: at("12:30") });
    expect(r.error?.code).toBe("42501");
  });
  it("удирдлага зөвхөн цуцална / manager can only cancel", async () => {
    expect((await as(db, U.manager, `update appointments set starts_at = starts_at + interval '30 min', ends_at = ends_at + interval '30 min' where id = $1`, [APPT1])).error).toBeTruthy();
    expect((await as(db, U.manager, `update appointments set status = 'cancelled' where id = $1`, [APPT1])).error).toBeUndefined();
  });
});

describe("харах эрх / who sees what", () => {
  it("ресепшн зөвхөн өөрийн салбарын цагийг харна / receptionist sees own branch only", async () => {
    const r1 = await as(db, U.reception1, `select branch_id from appointments`);
    expect(r1.rows.every((x) => x.branch_id === B.b1)).toBe(true);
    const r2 = await as(db, U.reception2, `select branch_id from appointments`);
    expect(r2.rows.length).toBe(1);
  });
  it("ресепшн онош, харшил уншихгүй / receptionist can't read diagnoses or allergies", async () => {
    expect((await as(db, U.reception1, `select * from read_medical_records($1)`, [P.p1])).error?.code).toBe("42501");
    expect((await as(db, U.reception1, `select * from read_patient_clinical($1)`, [P.p1])).error?.code).toBe("42501");
    expect((await as(db, U.reception1, `select * from medical_records`)).rows.length).toBe(0);
    expect((await as(db, U.reception1, `select * from patient_clinical`)).rows.length).toBe(0);
  });
  it("эмч өөрийн өвчтөний онош уншина, уншилт аудитад / dentist reads own patient's diagnoses, read is audited", async () => {
    const r = await as(db, U.dentistA, `select diagnosis from read_medical_records($1)`, [P.p1]);
    expect(r.rows.map((x) => x.diagnosis)).toEqual(["K04.0 Пульпит"]);
    const a = await db.query(`select actor from audit_log where action = 'READ' and table_name = 'medical_records' and row_id = $1`, [P.p1]);
    expect(a.rows.map((x) => x.actor)).toContain(U.dentistA);
  });
  it("эмч цаггүй өвчтөний онош уншихгүй / dentist can't read a patient they don't treat", async () => {
    expect((await as(db, U.dentistB, `select * from read_medical_records($1)`, [P.p1])).error?.code).toBe("42501");
  });
  it("удирдлага бүгдийг уншина, аудитад / manager reads everything, audited", async () => {
    expect((await as(db, U.manager, `select * from read_patient_clinical($1)`, [P.p1])).rows[0].allergies).toEqual(["Пенициллин"]);
    expect((await as(db, U.manager, `select * from read_xrays($1)`, [P.p1])).rows.length).toBe(1);
    const a = await db.query(`select count(*)::int n from audit_log where action = 'READ' and actor = $1`, [U.manager]);
    expect(a.rows[0].n).toBe(2);
  });
  it("ахлах эмч бүх онош уншиж, хяналтын тэмдэглэл нэмнэ / head dentist reads all and adds review remarks", async () => {
    expect((await as(db, U.head, `select * from read_medical_records($1)`, [P.p1])).rows.length).toBe(1);
    expect((await as(db, U.head, `insert into record_reviews (record_id, remark) values ($1, 'Зөв')`, [REC1])).error).toBeUndefined();
    expect((await as(db, U.dentistB, `insert into record_reviews (record_id, remark) values ($1, 'Зөв')`, [REC1])).error?.code).toBe("42501");
    // Тэмдэглэлийн эзэн эмч хяналтыг харна / The note's author sees the review
    expect((await as(db, U.dentistA, `select remark from record_reviews`)).rows.map((x) => x.remark)).toEqual(["Зөв"]);
    expect((await as(db, U.dentistB, `select remark from record_reviews`)).rows.length).toBe(0);
  });
  it("рентгенч утас харахгүй, ажлын жагсаалтад нэр бий / radiologist sees no phones; worklist has names", async () => {
    expect((await as(db, U.radiologist, `select phone from patients`)).rows.length).toBe(0);
    const w = await as(db, U.radiologist, `select * from radiology_worklist()`);
    expect(w.rows[0].full_name).toBe("Ж. Өвчтөн-1");
    expect(Object.keys(w.rows[0])).not.toContain("phone");
    expect((await as(db, U.radiologist, `select * from read_patient_clinical($1)`, [P.p1])).rows[0].allergies).toEqual(["Пенициллин"]);
  });
  it("системийн админ өвчтөн харахгүй / sysadmin sees no patients", async () => {
    expect((await as(db, U.sysadmin, `select * from patients`)).rows.length).toBe(0);
    expect((await as(db, U.sysadmin, `select * from read_patient_clinical($1)`, [P.p1])).error?.code).toBe("42501");
  });
  it("нэвтрээгүй хэрэглэгч юу ч харахгүй / anonymous users see nothing", async () => {
    expect((await as(db, null, `select * from patients`)).error?.code).toBe("42501");
  });
  it("хэн ч устгахгүй / nobody deletes", async () => {
    expect((await as(db, U.manager, `delete from appointments where id = $1`, [APPT1])).error?.code).toBe("42501");
  });
});

describe("үзлэг, нэхэмжлэх / visits and invoices", () => {
  const newVisit = async () => {
    const v = await as(db, U.dentistA, `insert into visits (branch_id, patient_id, dentist_id) values ($1,$2,$3) returning id`, [B.b1, P.p2, U.dentistA]);
    expect(v.error).toBeUndefined();
    return v.rows[0].id;
  };
  const items = JSON.stringify([{ service_id: S.exam }, { service_id: S.filling, tooth: "16" }]);

  it("шууд ирсэн өвчтөнд цаггүй үзлэг үүснэ / walk-in visit without an appointment", async () => {
    expect(await newVisit()).toBeTruthy();
  });
  it("баталгаажсан тэмдэглэл өөрчлөгдөхгүй / a signed note can't change", async () => {
    expect((await fails(`update medical_records set diagnosis = 'x' where id = '${REC1}'`)).message).toMatch(/signed/);
  });
  it("давтан баталгаажуулахад нэг нэхэмжлэх, тухайн үеийн үнэтэй / signing twice gives one invoice at current prices", async () => {
    const v = await newVisit();
    const a = await as(db, U.dentistA, `select sign_visit($1, $2::jsonb) id`, [v, items]);
    const b = await as(db, U.dentistA, `select sign_visit($1, $2::jsonb) id`, [v, items]);
    expect(a.rows[0].id).toBe(b.rows[0].id);
    const inv = await db.query(`select total_amount::int t, status from invoices where visit_id = $1`, [v]);
    expect(inv.rows).toEqual([{ t: 70000, status: "unpaid" }]);
    await db.exec(`insert into service_prices (service_id, price, valid_from) values ('${S.exam}', 15000, now() - interval '1 second')`);
    const again = await db.query(`select total_amount::int t from invoices where visit_id = $1`, [v]);
    expect(again.rows[0].t).toBe(70000);
  });
  it("бусдын үзлэгийг баталгаажуулахгүй / can't sign someone else's visit", async () => {
    const v = await newVisit();
    expect(msg(await as(db, U.dentistB, `select sign_visit($1, $2::jsonb)`, [v, items]))).toMatch(/not your visit/);
  });

  describe("төлбөр / payments", () => {
    const invoice = async () => {
      const v = await newVisit();
      return (await as(db, U.dentistA, `select sign_visit($1, $2::jsonb) id`, [v, items])).rows[0].id;
    };
    const pay = (uid, inv, amount, method = "cash") =>
      as(db, uid, `insert into payments (invoice_id, branch_id, method, amount, idempotency_key) values ($1, $2, $3, $4, gen_random_uuid()) returning status, ebarimt_status`,
        [inv, B.b1, method, amount]);
    const invState = async (inv) => (await db.query(`select paid_amount::int p, status from invoices where id = $1`, [inv])).rows[0];

    it("үлдэгдлээс их төлбөр татгалзана / rejects an amount above the balance", async () => {
      expect(msg(await pay(U.reception1, await invoice(), 70001))).toMatch(/balance/);
    });
    it("хэсэгчилсэн → бүрэн, төлбөр бүрт И-Баримт / partial then full, one e-receipt per payment", async () => {
      const inv = await invoice();
      const a = await pay(U.reception1, inv, 20000);
      expect(a.rows[0]).toEqual({ status: "confirmed", ebarimt_status: "pending" });
      expect(await invState(inv)).toEqual({ p: 20000, status: "partial" });
      await pay(U.reception1, inv, 50000);
      expect(await invState(inv)).toEqual({ p: 70000, status: "paid" });
      const n = await db.query(`select count(*)::int n from payments where invoice_id = $1 and ebarimt_status = 'pending'`, [inv]);
      expect(n.rows[0].n).toBe(2);
    });
    it("төлбөр эхэлсний дараа мөр түгжигдэнэ / lines lock after payment starts", async () => {
      const inv = await invoice();
      await pay(U.reception1, inv, 10000);
      expect((await fails(`insert into invoice_items (invoice_id, service_id, price) values ('${inv}', '${S.exam}', 1)`)).message).toMatch(/locked/);
    });
    it("нэхэмжлэхийн төлөвийг гараар солихгүй / invoice status can't be set by hand", async () => {
      const inv = await invoice();
      expect((await as(db, U.manager, `update invoices set status = 'paid' where id = $1`, [inv])).error).toBeTruthy();
    });
    it("буцаалт зөвхөн удирдлага / only a manager refunds", async () => {
      const inv = await invoice();
      await pay(U.reception1, inv, 70000);
      const id = (await db.query(`select id from payments where invoice_id = $1`, [inv])).rows[0].id;
      const r1 = await as(db, U.reception1, `update payments set status = 'refunded' where id = $1 returning id`, [id]);
      expect(r1.error || r1.rows.length === 0).toBeTruthy();
      expect((await as(db, U.manager, `update payments set status = 'refunded' where id = $1`, [id])).error).toBeUndefined();
      expect(await invState(inv)).toEqual({ p: 0, status: "unpaid" });
    });
    it("нэг нэхэмжлэхэд нэг л нээлттэй QPay / one open QPay request per invoice", async () => {
      const inv = await invoice();
      expect((await pay(U.reception1, inv, 10000, "qpay")).rows[0].status).toBe("pending");
      expect((await pay(U.reception1, inv, 10000, "qpay")).error?.code).toBe("23505");
    });
    it("ресепшн өөр салбарын нэхэмжлэхэд төлбөр авахгүй / receptionist can't take payment at another branch", async () => {
      expect((await pay(U.reception2, await invoice(), 1000)).error).toBeTruthy();
    });
  });
});

describe("бусад дүрэм / other rules", () => {
  it("ажилтныг зөвхөн админ засна, өөрийгөө идэвхгүй болгохгүй / only the admin edits staff, never their own account", async () => {
    await as(db, U.manager, `update profiles set is_active = false where id = '${U.dentistB}'`);
    expect((await db.query(`select is_active from profiles where id = '${U.dentistB}'`)).rows[0].is_active).toBe(true);
    expect(msg(await as(db, U.sysadmin, `update profiles set is_active = false where id = '${U.sysadmin}'`))).toMatch(/your own/);
    expect((await as(db, U.sysadmin, `update profiles set role = 'receptionist' where id = '${U.dentistB}'`)).error).toBeUndefined();
    expect((await as(db, U.sysadmin, `update profiles set is_active = false where id = '${U.dentistA}'`)).error).toBeUndefined();
    expect(msg(await book(U.reception1, { dentist: U.dentistA, from: at("10:00"), to: at("10:30") }))).toMatch(/active dentist/);
    expect(msg(await book(U.reception1, { dentist: U.dentistB, from: at("11:00"), to: at("11:30") }))).toMatch(/active dentist/);
  });
  it("гэр бүлийн өөр хүн нэг утсаар тусдаа хүсэлт илгээнэ / family members can send separate requests from one phone", async () => {
    const ins = (id, name) => db.query(`insert into booking_requests (id, branch_id, name, phone, preferred_at) values ($1, $2, $3, '99000101', $4)`, [id, B.b1, name, at("12:00")]);
    await ins("70000000-0000-0000-0000-000000000001", "Ж. Хүсэлт-1");
    await ins("70000000-0000-0000-0000-000000000002", "Ж. Хүсэлт-2");
    expect((await fails(`insert into booking_requests (id, branch_id, name, phone, preferred_at) values ('70000000-0000-0000-0000-000000000003', '${B.b1}', 'ж. хүсэлт-1', '99000101', '${at("12:00")}')`)).code).toBe("23505");
  });
  it("давтан татсан хүсэлт нэг мөр / pulling the same request twice gives one row", async () => {
    const q = `insert into booking_requests (id, branch_id, name, phone, preferred_at) values ('70000000-0000-0000-0000-000000000009', $1, 'Ж. Хүсэлт-9', '99000109', $2) on conflict (id) do nothing`;
    await db.query(q, [B.b1, at("13:00")]); await db.query(q, [B.b1, at("13:00")]);
    expect((await db.query(`select count(*)::int n from booking_requests where name = 'Ж. Хүсэлт-9'`)).rows[0].n).toBe(1);
  });
  it("аудитын бүртгэл өөрчлөгдөхгүй / the audit log can't be changed", async () => {
    expect((await fails(`delete from audit_log`)).message).toMatch(/append-only/);
  });
  it("дахин дуудлага 30 хоногт нэг, татгалзсан бол илгээхгүй / one recall per 30 days, none after opt-out", async () => {
    await db.exec(`insert into sms_log (patient_id, kind) values ('${P.p2}', 'recall')`);
    expect((await fails(`insert into sms_log (patient_id, kind) values ('${P.p2}', 'recall')`)).message).toMatch(/30 days/);
    await db.exec(`update patients set sms_reminder = false where id = '${P.p1}'`);
    expect((await fails(`insert into sms_log (patient_id, kind) values ('${P.p1}', 'reminder')`)).message).toMatch(/opted out/);
  });
  it("өвчтөн нэгтгэх, идэвхгүй болгох нь удирдлага / only a manager merges or deactivates patients", async () => {
    expect(msg(await as(db, U.reception1, `update patients set merged_into_id = $1 where id = $2`, [P.p2, P.p3]))).toMatch(/manager/);
    expect((await as(db, U.manager, `update patients set merged_into_id = $1 where id = $2`, [P.p2, P.p3])).error).toBeUndefined();
  });
  it("эмч өөрийн өвчтөнд дахин дуудлагын хугацаа тохируулна / dentist sets recall interval for own patient", async () => {
    expect((await as(db, U.dentistA, `insert into patient_recall (patient_id, interval_months, set_by) values ($1, 4, $2)`, [P.p1, U.dentistA])).error).toBeUndefined();
    expect((await as(db, U.dentistB, `insert into patient_recall (patient_id, interval_months, set_by) values ($1, 4, $2)`, [P.p2, U.dentistB])).error?.code).toBe("42501");
  });
  it("тариф засах: удирдлага, ахлах эмч / price changes: manager and head dentist", async () => {
    const q = `insert into service_prices (service_id, price, set_by) values ($1, 12000, $2)`;
    expect((await as(db, U.head, q, [S.exam, U.head])).error).toBeUndefined();
    expect((await as(db, U.reception1, q, [S.exam, U.reception1])).error?.code).toBe("42501");
  });
});
