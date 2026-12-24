// ตรวจว่าสิทธิ์ในฐานข้อมูลถูกต้อง:  npm run db:check
import { connect } from "./env.js";

const app = connect("DATABASE_URL");
const reader = connect("DATABASE_READER_URL");
let failed = 0;

async function expect(title, allowed, query) {
  let got = true;
  try {
    await query();
  } catch (error) {
    if (!["42501", "25006"].includes(error.code)) throw error; // ไม่มีสิทธิ์ / อ่านอย่างเดียว
    got = false;
  }
  if (got !== allowed) failed++;
  console.log(`${got === allowed ? "ผ่าน  " : "ไม่ผ่าน"}  ${title}`);
}

try {
  await expect("เว็บอ่านรายชื่อผู้สมัครไม่ได้", false, () => app`select 1 from members limit 1`);
  await expect("เว็บอ่านทีมไม่ได้", false, () => app`select 1 from teams limit 1`);
  await expect("เว็บอ่านผลงานไม่ได้", false, () => app`select 1 from submissions limit 1`);
  await expect("เว็บลบข้อมูลไม่ได้", false, () => app`delete from teams where false`);
  await expect("เว็บสร้างตารางไม่ได้", false, () => app`create table probe (id int)`);
  await expect("บัญชีดูข้อมูลอ่านได้", true, () => reader`select 1 from members limit 1`);
  await expect("บัญชีดูข้อมูลลบไม่ได้", false, () => reader`delete from teams where false`);
} finally {
  await Promise.all([app.end(), reader.end()]);
}
process.exit(failed ? 1 : 0);
