import assert from "node:assert/strict";
import { test } from "node:test";
import { toCsv } from "../lib/csv.js";
import { validateRegistration } from "../lib/validation.js";

const good = () => ({
  track: "Blue Team",
  team: "  ทีม   ทดสอบ ",
  members: [
    { name: "สมชาย ใจดี", school: "โรงเรียนทดสอบ", grade: "ม.5", email: "A@Example.com", phone: "081-234-5678" },
    { name: "สมหญิง ใจดี", school: "โรงเรียนทดสอบ", grade: "ม.6", email: "x@y.com", phone: "1" },
  ],
});

test("ข้อมูลถูกต้องถูกจัดรูปแบบ", () => {
  const r = validateRegistration(good());
  assert.equal(r.ok, true);
  assert.equal(r.data.team, "ทีม ทดสอบ");
  assert.equal(r.data.members[0].email, "a@example.com");
  assert.equal(r.data.members[0].phone, "0812345678");
  assert.equal(r.data.members[1].email, null, "เก็บช่องทางติดต่อเฉพาะหัวหน้าทีม");
});

test("ปฏิเสธข้อมูลผิด", () => {
  const bad = good();
  bad.track = "Black Team";
  bad.members[0].grade = "ม.4";
  bad.members[0].email = "abc";
  const r = validateRegistration(bad);
  assert.deepEqual(Object.keys(r.errors).sort(), ["members.0.email", "members.0.grade", "track"]);
});

test("จำนวนคนต้องเป็น 2–3 และข้อมูลแปลกๆ ไม่ทำให้พัง", () => {
  for (const members of [[], [good().members[0]], Array(4).fill(good().members[0]), "x", null])
    assert.equal(validateRegistration({ ...good(), members }).ok, false);
  for (const input of [null, 1, "x", { track: {}, team: [], members: [null, 5] }])
    assert.equal(validateRegistration(input).ok, false);
});

test("CSV กันสูตร Excel", () => {
  const csv = toCsv(["a"], [["=HYPERLINK(1)"], ['he said "hi"']]);
  assert.match(csv, /"'=HYPERLINK\(1\)"/);
  assert.match(csv, /"he said ""hi"""/);
});
