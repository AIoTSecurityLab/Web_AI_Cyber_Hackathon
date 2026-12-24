// อ่านข้อมูลและกรอง  อ่านมาทั้งหมดแล้วกรองในโปรแกรม ข้อมูลที่พิมพ์ค้นจึงไม่เคยเข้าไปในคำสั่ง SQL

export async function loadTeams(sql) {
  // อ่านทีมก่อน ทีมที่เห็นจะมีสมาชิกและผลงานครบเสมอ
  const teams = await sql`select id, reference, track, name, consent_version, consented_at, created_at from teams order by created_at desc`;
  const members = await sql`select team_id, position, name, school, grade, email, phone from members order by team_id, position`;
  const submissions = await sql`select * from submissions`;
  const byTeam = new Map(teams.map((t) => [t.id, { ...t, members: [], submission: null }]));
  for (const m of members) byTeam.get(m.team_id)?.members.push(m);
  for (const s of submissions) if (byTeam.has(s.team_id)) byTeam.get(s.team_id).submission = s;
  return [...byTeam.values()];
}

function matcher(q) {
  const text = q.trim().toLowerCase();
  if (!text) return () => true;
  // พิมพ์เบอร์แบบมีขีดหรือเว้นวรรคก็หาเจอ
  const digits = /^[\d\s-]+$/.test(text) ? text.replace(/\D/g, "") : "";
  return (values) => values.some((v) => v.toLowerCase().includes(text) || (digits && v.includes(digits)));
}

const memberFields = (m) => [m.name, m.school, m.email, m.phone];
const memberPass = (m, f) => (!f.grade || m.grade === f.grade) && (!f.school || m.school === f.school);

export function filterTeams(teams, f) {
  const found = matcher(f.q);
  return teams.filter(
    (t) =>
      (!f.track || t.track === f.track) &&
      t.members.some((m) => memberPass(m, f)) &&
      found([t.name, t.reference, ...t.members.flatMap(memberFields)]),
  );
}

export function filterMembers(teams, f) {
  const found = matcher(f.q);
  return teams
    .filter((t) => !f.track || t.track === f.track)
    .flatMap((team) => team.members.map((member) => ({ team, member })))
    .filter(({ team, member }) => memberPass(member, f) && found([team.name, team.reference, ...memberFields(member)]));
}
