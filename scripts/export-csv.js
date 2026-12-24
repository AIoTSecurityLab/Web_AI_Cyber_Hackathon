// ดึงรายชื่อผู้สมัครทั้งหมดเป็นไฟล์ CSV:  npm run export
import { mkdir, writeFile } from "node:fs/promises";
import postgres from "postgres";
import { toCsv } from "../lib/csv.js";

try {
  process.loadEnvFile(".env");
} catch {
  // ใช้ค่าจาก environment ของระบบ
}
if (!process.env.DATABASE_ADMIN_URL) {
  console.error("ยังไม่ได้ตั้งค่า DATABASE_ADMIN_URL ในไฟล์ .env");
  process.exit(1);
}

const sql = postgres(process.env.DATABASE_ADMIN_URL, { max: 1 });
try {
  const rows = await sql`
    select t.created_at, t.id, t.track, t.name as team, m.position, m.name, m.school, m.grade, m.email, m.phone
    from teams t join members m on m.team_id = t.id
    order by t.created_at, t.id, m.position`;
  const phone = (p) => (p ? p.replace(/^(\d{3})(\d{3})(\d+)$/, "$1-$2-$3") : "");
  const csv = toCsv(
    ["สมัครเมื่อ", "รหัสใบสมัคร", "Track", "ทีม", "คนที่", "ชื่อ-นามสกุล", "โรงเรียน", "ชั้น", "อีเมล", "เบอร์โทร"],
    rows.map((r) => [
      r.created_at.toLocaleString("sv-SE", { timeZone: "Asia/Bangkok" }),
      r.id.slice(0, 8).toUpperCase(),
      r.track, r.team, r.position, r.name, r.school, r.grade, r.email, phone(r.phone),
    ]),
  );
  await mkdir("exports", { recursive: true });
  const file = `exports/registrations-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.csv`;
  await writeFile(file, csv, { mode: 0o600 });
  console.log(`บันทึก ${new Set(rows.map((r) => r.id)).size} ทีม (${rows.length} คน) ที่ ${file}`);
} finally {
  await sql.end();
}
