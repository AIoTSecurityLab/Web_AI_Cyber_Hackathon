// ส่งออกใบสมัครเป็น CSV
//   npm run export              ฉบับผู้จัด (มีข้อมูลติดต่อ)
//   npm run export -- --judges  ฉบับกรรมการ (ไม่มีชื่อ อีเมล เบอร์โทร)
import { mkdir, writeFile } from "node:fs/promises";
import { toCsv } from "../lib/csv.js";
import { connect } from "./env.js";

const judges = process.argv.includes("--judges");
const sql = connect("DATABASE_READER_URL");
const when = (date) => date.toLocaleString("sv-SE", { timeZone: "Asia/Bangkok" });
const answers = ["problem", "idea", "impact", "feasibility", "scalability", "slide_url", "video_url"];
const answerTitles = ["ปัญหา", "ไอเดีย", "ผลกระทบ", "ทำได้จริง", "ขยายผล", "สไลด์", "วิดีโอ"];

try {
  let header, rows, teamCount;
  if (judges) {
    const data = await sql`
      select t.reference, t.track, t.name as team, s.*
      from teams t join submissions s on s.team_id = t.id order by t.created_at`;
    header = ["รหัสใบสมัคร", "Track", "ทีม", ...answerTitles];
    rows = data.map((r) => [r.reference, r.track, r.team, ...answers.map((k) => r[k])]);
    teamCount = data.length;
  } else {
    const data = await sql`
      select t.created_at, t.reference, t.track, t.name as team, m.position, m.name, m.school, m.grade, m.email, m.phone,
             count(*) over (partition by lower(m.name), lower(m.school)) as same_person, s.*
      from teams t join members m on m.team_id = t.id join submissions s on s.team_id = t.id
      order by t.created_at, t.id, m.position`;
    header = ["สมัครเมื่อ", "รหัสใบสมัคร", "Track", "ทีม", "คนที่", "ชื่อ-นามสกุล", "สถานศึกษา", "ชั้น", "อีเมล", "เบอร์โทร", "ควรตรวจ", ...answerTitles];
    rows = data.map((r) => [
      when(r.created_at), r.reference, r.track, r.team, r.position, r.name, r.school, r.grade, r.email,
      r.phone.replace(/^(\d{3})(\d{3})(\d+)$/, "$1-$2-$3"),
      Number(r.same_person) > 1 ? "ชื่อและสถานศึกษาซ้ำ" : "",
      ...answers.map((k) => (r.position === 1 ? r[k] : "")),
    ]);
    teamCount = new Set(data.map((r) => r.reference)).size;
  }
  await mkdir("exports", { recursive: true });
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  const file = `exports/${judges ? "judges" : "registrations"}-${stamp}.csv`;
  await writeFile(file, toCsv(header, rows), { mode: 0o600 });
  console.log(`บันทึก ${teamCount} ทีม ที่ ${file}`);
} finally {
  await sql.end();
}
