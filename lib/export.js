// สร้างไฟล์ CSV ใช้ร่วมกันระหว่างคำสั่ง npm run export กับหน้าแอดมิน
import { toCsv } from "./csv.js";

const answers = ["problem", "idea", "impact", "feasibility", "scalability", "slide_url", "video_url"];
const answerTitles = ["ปัญหา", "ไอเดีย", "ผลกระทบ", "ทำได้จริง", "ขยายผล", "สไลด์", "วิดีโอ"];

export const bangkokTime = (date) => date.toLocaleString("sv-SE", { timeZone: "Asia/Bangkok" });
export const dashedPhone = (phone) => phone.replace(/^(\d{3})(\d{3})(\d+)$/, "$1-$2-$3");

// judges = true: ฉบับกรรมการ ไม่มีชื่อ อีเมล เบอร์โทร
export async function buildCsv(sql, judges) {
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
      bangkokTime(r.created_at), r.reference, r.track, r.team, r.position, r.name, r.school, r.grade, r.email,
      dashedPhone(r.phone),
      Number(r.same_person) > 1 ? "ชื่อและสถานศึกษาซ้ำ" : "",
      ...answers.map((k) => (r.position === 1 ? r[k] : "")),
    ]);
    teamCount = new Set(data.map((r) => r.reference)).size;
  }
  const stamp = bangkokTime(new Date()).replace(/[: ]/g, "-");
  return { csv: toCsv(header, rows), teamCount, name: `${judges ? "judges" : "registrations"}-${stamp}.csv` };
}
