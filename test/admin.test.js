import assert from "node:assert/strict";
import { request } from "node:http";
import { after, before, test } from "node:test";
import { createAdmin } from "../admin/app.js";
import { filterMembers, filterTeams } from "../admin/data.js";

const PASSWORD = "correct horse $battery#";
const member = (n, extra = {}) => ({
  position: n, name: `สมาชิก ${n}`, school: "โรงเรียนหนึ่ง", grade: "ม.5", email: `m${n}@example.com`, phone: `081234567${n}`, ...extra,
});
const team = (reference, name, extra = {}) => ({
  reference, name, track: "Blue Team", consent_version: "draft-1", created_at: new Date("2027-01-10T10:00:00Z"),
  members: [member(1), member(2, { grade: "ม.6", school: "โรงเรียนสอง" })],
  submission: { problem: "<script>alert(1)</script>", idea: "a", impact: "b", feasibility: "c", scalability: "d", slide_url: "https://drive.google.com/file/d/1", video_url: "javascript:alert(1)" },
  ...extra,
});
const teams = [team("AAAA1111", '"><img src=x onerror=alert(1)>'), team("BBBB2222", "ม้าไม้", { track: "Red Team" })];

let clock = 1_000_000;
let server, port;
before(async () => {
  server = createAdmin({ password: PASSWORD, load: async () => teams, csv: async () => ({ csv: "x", name: "a.csv" }), now: () => clock, log: () => {} });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  port = server.address().port;
});
after(() => server.close());

function call(path, { method = "GET", headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const req = request({ host: "127.0.0.1", port, path, method, headers: { connection: "close", ...headers } }, (res) => {
      let text = "";
      res.on("data", (c) => (text += c));
      res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, text }));
    });
    req.on("error", reject);
    req.end(body);
  });
}
const login = (password, headers = {}) =>
  call("/login", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", ...headers }, body: `password=${encodeURIComponent(password)}` });
const session = async () => ({ cookie: (await login(PASSWORD)).headers["set-cookie"][0].split(";")[0] });

test("ยังไม่เข้าระบบ เห็นข้อมูลไม่ได้", async () => {
  for (const path of ["/", "/members", "/team/AAAA1111", "/export/organizer.csv", "/export/judges.csv"]) {
    const res = await call(path);
    assert.equal(res.status, 303, path);
    assert.equal(res.headers.location, "/login");
    assert.equal(res.text, "");
  }
  assert.equal((await call("/", { headers: { cookie: `admin_session=${"0".repeat(64)}` } })).status, 303);
});

test("เข้าระบบได้ คุกกี้ปลอดภัย และออกจากระบบแล้วใช้ต่อไม่ได้", async () => {
  const res = await login(PASSWORD, { origin: `http://127.0.0.1:${port}` });
  assert.equal(res.status, 303);
  assert.match(res.headers["set-cookie"][0], /HttpOnly; SameSite=Strict/);
  const headers = { cookie: res.headers["set-cookie"][0].split(";")[0] };
  const home = await call("/", { headers });
  assert.equal(home.status, 200);
  assert.match(home.headers["content-security-policy"], /default-src 'none'/);
  assert.equal(home.headers["cache-control"], "no-store");
  assert.equal((await call("/export/judges.csv", { headers })).headers["content-disposition"], 'attachment; filename="a.csv"');
  await call("/logout", { method: "POST", headers });
  assert.equal((await call("/", { headers })).status, 303);
});

test("ข้อความจากผู้สมัครไม่กลายเป็นโค้ด", async () => {
  const headers = await session();
  for (const path of ["/", "/members", "/team/AAAA1111"]) {
    const { text } = await call(path, { headers });
    assert.ok(!text.includes("<img src=x"), path);
    assert.ok(!text.includes("<script>"), path);
    assert.ok(!text.includes('href="javascript:'), path);
  }
});

test("ปฏิเสธชื่อเว็บแปลกและฟอร์มจากเว็บอื่น", async () => {
  assert.equal((await call("/login", { headers: { host: "evil.example.com" } })).status, 403);
  assert.equal((await login(PASSWORD, { origin: "https://evil.example.com" })).status, 403);
});

test("ไม่ได้ใช้ 30 นาที ต้องเข้าใหม่", async () => {
  const headers = await session();
  clock += 29 * 60_000;
  assert.equal((await call("/", { headers })).status, 200);
  clock += 31 * 60_000;
  assert.equal((await call("/", { headers })).status, 303);
});

test("ใส่ผิด 5 ครั้ง ถูกล็อก 15 นาที", async () => {
  for (let i = 0; i < 5; i++) assert.equal((await login("wrong password!")).status, 401);
  assert.equal((await login(PASSWORD)).status, 429);
  clock += 16 * 60_000;
  assert.equal((await login(PASSWORD)).status, 303);
});

test("รหัสสั้นเกินไป ไม่ยอมเปิด", () => {
  assert.throws(() => createAdmin({ password: "short" }));
  assert.throws(() => createAdmin({ password: "" }));
});

test("ตัวกรอง", () => {
  const f = (extra) => ({ q: "", track: "", grade: "", school: "", ...extra });
  assert.equal(filterTeams(teams, f()).length, 2);
  assert.equal(filterTeams(teams, f({ track: "Red Team" })).length, 1);
  assert.equal(filterTeams(teams, f({ q: "ม้าไม้" })).length, 1);
  assert.equal(filterTeams(teams, f({ q: "081-234-5671" })).length, 2);
  // ชั้นและสถานศึกษาต้องเป็นของคนเดียวกัน
  assert.equal(filterTeams(teams, f({ grade: "ม.5", school: "โรงเรียนสอง" })).length, 0);
  assert.equal(filterMembers(teams, f({ grade: "ม.6" })).length, 2);
  assert.equal(filterMembers(teams, f({ q: "bbbb2222", grade: "ม.5" })).length, 1);
});
