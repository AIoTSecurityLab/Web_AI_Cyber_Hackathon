import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { isExpired } from "../lib/expiry.js";
import { hasDraft, loadDraft, saveDraft } from "../lib/draft.js";
import { clearSubmissionKey, dropExpiredKey, submissionKey } from "../lib/submission-key.js";

const DAY = 24 * 60 * 60 * 1000;
let clock;
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => store.get(k) ?? null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};
Date.now = () => clock;

beforeEach(() => {
  clearSubmissionKey();
  store.clear();
  clock = Date.parse("2027-01-10T12:00:00+07:00");
});

test("แบบร่างอยู่ 7 วันหลังแก้ครั้งล่าสุด แล้วถูกลบ", () => {
  saveDraft({ team: "ก" });
  clock += 6 * DAY;
  saveDraft({ team: "ข" });
  clock += 6 * DAY;
  assert.equal(loadDraft().team, "ข");
  clock += 2 * DAY;
  assert.equal(hasDraft(), false);
  assert.equal(store.size, 0);
});

test("เปิดดูเฉยๆ โดยไม่แก้ ไม่เลื่อนวันหมดอายุ", () => {
  saveDraft({ team: "ก" });
  clock += 6 * DAY;
  saveDraft({ team: "ก" });
  clock += 2 * DAY;
  assert.equal(hasDraft(), false);
});

test("แบบร่างรุ่นเก่าที่ไม่มีเวลา ถือว่าหมดอายุ", () => {
  store.set("hackathon-draft-v1", JSON.stringify({ values: { team: "ก" } }));
  assert.equal(loadDraft(), null);
});

test("ปิดรับแล้ว ข้อมูลในเครื่องถูกลบ", () => {
  saveDraft({ team: "ก" });
  submissionKey("a@example.com");
  clock = Date.parse("2027-02-01T00:00:00+07:00");
  assert.equal(isExpired(clock), true);
  hasDraft();
  dropExpiredKey();
  assert.equal(store.size, 0);
});

test("ปิดแท็บแล้วเปิดใหม่ ได้รหัสกันส่งซ้ำเดิม และไม่เก็บอีเมลไว้", async () => {
  const first = submissionKey("lead@example.com");
  const newTab = await import("../lib/submission-key.js?new-tab"); // โหลดใหม่ = ไม่มีค่าในหน่วยความจำ
  assert.equal(newTab.submissionKey("lead@example.com"), first);
  assert.ok(![...store.values()].join().includes("example"));
});

test("เปลี่ยนหัวหน้าทีม ลบ หรือเกิน 7 วัน ได้รหัสใหม่", () => {
  const first = submissionKey("a@example.com");
  assert.notEqual(submissionKey("b@example.com"), first);
  const second = submissionKey("a@example.com");
  clearSubmissionKey();
  const third = submissionKey("a@example.com");
  assert.notEqual(third, second);
  clock += 8 * DAY;
  assert.notEqual(submissionKey("a@example.com"), third);
});
