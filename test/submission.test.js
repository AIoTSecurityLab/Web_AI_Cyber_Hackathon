import assert from "node:assert/strict";
import test from "node:test";
import { form } from "../content/form.js";
import { makeReference } from "../lib/reference.js";
import { checkSubmission } from "../lib/submission.js";

const person = (n, extra) => ({
  [`m${n}name`]: `สมาชิก  ${n}`,
  [`m${n}sch`]: "โรงเรียนตัวอย่าง",
  [`m${n}g`]: "ม.5",
  [`m${n}mail`]: `Person${n}@Example.com`,
  [`m${n}tel`]: `081-000-000${n}`,
  ...extra,
});
const good = (extra) => ({
  track: "Red Team",
  team: "  Trojan   Horse ",
  size: "2 คน",
  ...person(1),
  ...person(2),
  prob: "ปัญหา",
  idea: "ไอเดีย",
  impact: "ผลกระทบ",
  feas: "ทำได้",
  scale: "ขยาย",
  slide: "HTTPS://drive.google.com/file/d/1abc/view",
  clip: "https://youtu.be/abc",
  agree: true,
  ...extra,
});

test("จัดรูปข้อมูลก่อนบันทึก", () => {
  const { ok, data } = checkSubmission(good());
  assert.equal(ok, true);
  assert.deepEqual(data.team, { track: "Red Team", name: "Trojan Horse", nameKey: "trojan horse" });
  assert.equal(data.members.length, 2);
  assert.deepEqual(data.members[0], {
    position: 1,
    name: "สมาชิก 1",
    school: "โรงเรียนตัวอย่าง",
    grade: "ม.5",
    email: "person1@example.com",
    phone: "0810000001",
  });
  assert.equal(data.submission.slideUrl, "https://drive.google.com/file/d/1abc/view");
});

test("ไม่รับข้อมูลที่ผิด แม้เบราว์เซอร์จะส่งมา", () => {
  const bad = (extra, field) => {
    const result = checkSubmission(good(extra));
    assert.equal(result.ok, false, field);
    assert.ok(result.errors[field], `${field}: ${JSON.stringify(result.errors)}`);
  };
  bad({ agree: "true" }, "agree");
  bad({ track: "Green Team" }, "track");
  bad({ size: "9 คน" }, "size");
  bad({ team: 123 }, "team");
  bad({ team: "\u200b\u200b" }, "team");
  bad({ team: "a".repeat(61) }, "team");
  bad({ m1g: "ม.4" }, "m1g");
  bad({ m2mail: "person1@example.com" }, "m2mail");
  bad({ m2tel: "+66 81 000 0001" }, "m2tel");
  bad({ prob: "ก".repeat(4001) }, "prob");
  bad({ slide: "javascript:alert(1)" }, "slide");
  bad({ clip: `https://youtu.be/${"a".repeat(500)}` }, "clip");
  assert.equal(checkSubmission(null).ok, false);
});

test("ทีม 2 คน ไม่เก็บข้อมูลคนที่ 3 ที่ค้างในแบบร่าง และทีม 3 คนต้องครบ", () => {
  assert.equal(checkSubmission(good({ ...person(3) })).data.members.length, 2);
  assert.equal(checkSubmission(good({ size: "3 คน" })).ok, false);
  assert.equal(checkSubmission(good({ size: "3 คน", ...person(3) })).data.members.length, 3);
});

test("ช่องในฟอร์มต้องมีที่เก็บครบ (ถ้าเทสต์นี้พัง แก้ db/schema.js และ lib/submission.js)", () => {
  const saved = ["track", "team", "size", "prob", "idea", "impact", "feas", "scale", "slide", "clip", "agree"];
  for (const f of form.flatMap((p) => p.fields)) {
    if (f.type === "head") continue;
    assert.ok(saved.includes(f.id) || /^m[1-3](name|sch|g|mail|tel)$/.test(f.id), f.id);
  }
});

test("รหัสใบสมัคร: ส่งซ้ำได้รหัสเดิม และขึ้นกับค่าลับ", () => {
  const key = "11111111-1111-4111-8111-111111111111";
  assert.match(makeReference(key, "s"), /^[A-HJ-NP-Z2-9]{8}$/);
  assert.equal(makeReference(key, "s"), makeReference(key, "s"));
  assert.notEqual(makeReference(key, "s"), makeReference(key, "t"));
  assert.throws(() => makeReference(key, ""));
});
