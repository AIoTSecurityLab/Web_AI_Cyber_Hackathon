// ส่งออกใบสมัครเป็น CSV
//   npm run export              ฉบับผู้จัด (มีข้อมูลติดต่อ)
//   npm run export -- --judges  ฉบับกรรมการ (ไม่มีชื่อ อีเมล เบอร์โทร)
import { mkdir, writeFile } from "node:fs/promises";
import { buildCsv } from "../lib/export.js";
import { connect } from "./env.js";

const sql = connect("DATABASE_READER_URL");

try {
  const { csv, teamCount, name } = await buildCsv(sql, process.argv.includes("--judges"));
  await mkdir("exports", { recursive: true });
  await writeFile(`exports/${name}`, csv, { mode: 0o600 });
  console.log(`บันทึก ${teamCount} ทีม ที่ exports/${name}`);
} finally {
  await sql.end();
}
