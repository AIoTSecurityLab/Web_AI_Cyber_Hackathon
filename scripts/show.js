// ดูใบสมัครในฐานข้อมูลแบบเร็วๆ:  npm run db:show
import { connect } from "./env.js";

const sql = connect("DATABASE_READER_URL");
try {
  const rows = await sql`
    select t.reference as "รหัส", t.track, t.name as "ทีม", count(m.*)::int as "จำนวนคน",
           to_char(t.created_at at time zone 'Asia/Bangkok', 'YYYY-MM-DD HH24:MI') as "ส่งเมื่อ"
    from teams t join members m on m.team_id = t.id
    group by t.id order by t.created_at`;
  console.log(`มีใบสมัคร ${rows.length} ทีม`);
  if (rows.length) console.table([...rows]);
} finally {
  await sql.end();
}
