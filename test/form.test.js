import assert from "node:assert/strict";
import test from "node:test";
import { form, initialValues } from "../content/form.js";
import { checkField, countWords, isPageDone, videoHost } from "../lib/form-rules.js";
import { isEarlyTest, stateAt } from "../lib/registration-state.js";

const field = (id) => form.flatMap((p) => p.fields).find((f) => f.id === id);

test("ช่วงรับสมัครตามเวลาไทย", () => {
  assert.equal(stateAt(Date.parse("2027-01-04T23:59:59+07:00")), "before");
  assert.equal(stateAt(Date.parse("2027-01-05T00:00:00+07:00")), "open");
  assert.equal(stateAt(Date.parse("2027-01-31T23:59:59+07:00")), "open");
  assert.equal(stateAt(Date.parse("2027-02-01T00:00:00+07:00")), "closed");
});

test("นับคำภาษาไทยและบอกจำนวนคำที่เกิน", () => {
  assert.equal(countWords("   "), 0);
  assert.equal(countWords("hello world"), 2);
  assert.ok(countWords("เราจะใช้ปัญญาประดิษฐ์ตรวจลิงก์หลอกลวง") > 3);
  assert.equal(checkField(field("prob"), { prob: "a ".repeat(200) }), "");
  assert.match(checkField(field("prob"), { prob: "a ".repeat(210) }), /ตัดออกอีก 10 คำ/);
});

test("ลิงก์วิดีโอรับเฉพาะ https ของ YouTube และ Google Drive", () => {
  assert.equal(videoHost("https://youtu.be/abc"), "YouTube");
  assert.equal(videoHost("https://drive.google.com/file/d/1/view"), "Google Drive");
  for (const bad of ["http://youtu.be/abc", "https://youtube.com.evil.test/x", "https://youtu.be@evil.test/x", "javascript:alert(1)", "https://youtu.be"]) {
    assert.equal(videoHost(bad), "", bad);
  }
});

test("ลิงก์สไลด์รับเฉพาะลิงก์แชร์ของ Google Drive และ Slides", () => {
  const slide = field("slide");
  const check = (url) => checkField(slide, { slide: url });
  for (const good of [
    "https://drive.google.com/file/d/1AbC-_9/view?usp=sharing",
    "https://drive.google.com/open?id=1AbC",
    "https://drive.google.com/drive/folders/1AbC",
    "https://docs.google.com/presentation/d/1AbC/edit",
  ]) assert.equal(check(good), "", good);
  for (const bad of [
    "http://drive.google.com/file/d/1/view",
    "https://drive.google.com/drive/my-drive",
    "https://docs.google.com/forms/d/1/viewform",
    "https://drive.google.com.evil.test/file/d/1",
    "https://drive.google.com@evil.test/file/d/1",
    "https://youtu.be/abc",
    "slide.pdf",
  ]) assert.match(check(bad), /Google Drive/, bad);
  assert.match(check(""), /ต้องกรอก/);
});

test("สมาชิกคนที่ 3 ตรวจเฉพาะทีม 3 คน และอีเมลห้ามซ้ำ", () => {
  const team = form.find((p) => p.id === "team");
  const values = { ...initialValues, team: "ทีม" };
  for (const n of [1, 2]) {
    Object.assign(values, { [`m${n}name`]: "ก", [`m${n}sch`]: "ข", [`m${n}g`]: "ม.6", [`m${n}mail`]: `m${n}@example.com`, [`m${n}tel`]: `081-234-567${n}` });
  }
  assert.equal(isPageDone(team, values), true);
  assert.equal(isPageDone(team, { ...values, size: "3 คน" }), false);
  assert.match(checkField(field("m2mail"), { ...values, m2mail: "M1@example.com" }), /ซ้ำกับคนที่ 1/);
});

test("ชั้นปีรับแค่ ม.5 และ ม.6 แม้เป็นค่าจากแบบร่างเก่า", () => {
  const grade = form.find((p) => p.id === "team").fields.find((f) => f.id === "m1g");
  assert.equal(checkField(grade, { m1g: "ม.5" }), "");
  assert.notEqual(checkField(grade, { m1g: "ปวช." }), "");
});

test("โหมดทดลองก่อนเปิดรับ หมดผลเองเมื่อถึงวันเปิด", () => {
  const before = Date.parse("2027-01-04T12:00:00+07:00");
  delete process.env.REGISTRATION_TEST;
  assert.equal(isEarlyTest(before), false);
  process.env.REGISTRATION_TEST = "true";
  assert.equal(isEarlyTest(before), true);
  assert.equal(isEarlyTest(Date.parse("2027-01-05T00:00:00+07:00")), false);
  assert.equal(isEarlyTest(Date.parse("2027-02-01T00:00:00+07:00")), false);
  delete process.env.REGISTRATION_TEST;
});
