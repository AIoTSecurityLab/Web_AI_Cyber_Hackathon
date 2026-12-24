// หน้าตาของหน้าแอดมิน  ทุกค่าที่แทรกใน html`` ถูกแปลงตัวอักษรพิเศษให้เอง (กันแทรกสคริปต์)
import { grades, tracks } from "../content/register.js";
import { bangkokTime, dashedPhone } from "../lib/export.js";

class Safe {
  constructor(text) {
    this.text = text;
  }
}
const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const render = (v) =>
  v instanceof Safe ? v.text : Array.isArray(v) ? v.map(render).join("") : String(v ?? "").replace(/[&<>"']/g, (c) => entities[c]);
export const html = (parts, ...values) => new Safe(parts.reduce((out, part, i) => out + render(values[i - 1]) + part));

const page = (title, body, signedIn = true, current = "") =>
  "<!doctype html>" +
  render(html`<html lang="th">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${title} | แอดมิน AI Cyber Hackathon</title>
<link rel="stylesheet" href="/style.css">
</head>
<body>
${
  signedIn
    ? html`<header>
  <strong>ข้อมูลผู้สมัคร</strong>
  <nav>
    <a href="/" class="${current === "teams" ? "on" : ""}">ทีม</a>
    <a href="/members" class="${current === "members" ? "on" : ""}">สมาชิก</a>
  </nav>
  <form method="post" action="/logout"><button class="quiet">ออกจากระบบ</button></form>
</header>`
    : ""
}
<main>${body}</main>
</body>
</html>`);

export const loginPage = (error = "") =>
  page(
    "เข้าสู่ระบบ",
    html`<form class="login" method="post" action="/login">
  <h1>แอดมิน</h1>
  <label for="password">รหัสผ่าน</label>
  <input id="password" name="password" type="password" autocomplete="current-password" required autofocus>
  ${error ? html`<p class="error" role="alert">${error}</p>` : ""}
  <button>เข้าสู่ระบบ</button>
</form>`,
    false,
  );

export const messagePage = (title, text) => page(title, html`<h1>${title}</h1><p>${text}</p><p><a href="/">กลับหน้าแรก</a></p>`, false);

const select = (name, label, all, options, value) => html`<label>${label}
  <select name="${name}">
    <option value="">${all}</option>
    ${options.map((o) => html`<option value="${o}" ${o === value ? new Safe("selected") : ""}>${o}</option>`)}
  </select>
</label>`;

function filterBar(action, f, teams) {
  const schools = [...new Set(teams.flatMap((t) => t.members.map((m) => m.school)))].sort((a, b) => a.localeCompare(b, "th"));
  return html`<form class="filters" method="get" action="${action}">
  <label class="grow">ค้นหา<input type="search" name="q" value="${f.q}" placeholder="ชื่อทีม ชื่อคน รหัส อีเมล เบอร์"></label>
  ${select("track", "Track", "ทุก Track", tracks.map((t) => t.value), f.track)}
  ${select("grade", "ชั้นปี", "ทุกชั้น", grades, f.grade)}
  ${select("school", "สถานศึกษา", "ทุกแห่ง", schools, f.school)}
  <button>กรอง</button>
  <a href="${action}">ล้าง</a>
</form>`;
}

const summary = (teams) => {
  const people = teams.flatMap((t) => t.members);
  const count = (label, n) => html`<div><b>${n}</b><span>${label}</span></div>`;
  return html`<section class="summary">
  ${count("ทีม", teams.length)}
  ${count("คน", people.length)}
  ${tracks.map((t) => count(t.value, teams.filter((x) => x.track === t.value).length))}
  ${grades.map((g) => count(g, people.filter((m) => m.grade === g).length))}
</section>`;
};

const downloads = html`<p class="downloads">
  <a class="button" href="/export/organizer.csv">ดาวน์โหลด CSV ผู้จัด (ทุกทีม)</a>
  <a class="button quiet" href="/export/judges.csv">ดาวน์โหลด CSV กรรมการ (ทุกทีม)</a>
</p>`;

const table = (heads, rows, empty) =>
  rows.length
    ? html`<div class="scroll"><table><thead><tr>${heads.map((x) => html`<th>${x}</th>`)}</tr></thead><tbody>${rows}</tbody></table></div>`
    : html`<p class="empty">${empty}</p>`;

export const teamsPage = (all, shown, f) =>
  page(
    "ทีม",
    html`${summary(all)}${downloads}${filterBar("/", f, all)}
<p>พบ ${shown.length} จาก ${all.length} ทีม</p>
${table(
  ["รหัส", "ทีม", "Track", "สมาชิก", "สถานศึกษา", "สมัครเมื่อ"],
  shown.map(
    (t) => html`<tr>
  <td><a href="/team/${t.reference}">${t.reference}</a></td>
  <td>${t.name}</td><td>${t.track}</td><td>${t.members.length}</td>
  <td>${[...new Set(t.members.map((m) => m.school))].join(", ")}</td>
  <td class="nowrap">${bangkokTime(t.created_at)}</td>
</tr>`,
  ),
  all.length ? "ไม่พบทีมที่ตรงกับตัวกรอง" : "ยังไม่มีใบสมัคร",
)}`,
    true,
    "teams",
  );

export const membersPage = (all, shown, f) =>
  page(
    "สมาชิก",
    html`${filterBar("/members", f, all)}
<p>พบ ${shown.length} คน</p>
${table(
  ["ชื่อ-นามสกุล", "ชั้น", "สถานศึกษา", "อีเมล", "เบอร์โทร", "ทีม", "Track"],
  shown.map(
    ({ team, member: m }) => html`<tr>
  <td>${m.name}${m.position === 1 ? html` <small>หัวหน้า</small>` : ""}</td>
  <td>${m.grade}</td><td>${m.school}</td><td>${m.email}</td><td class="nowrap">${dashedPhone(m.phone)}</td>
  <td><a href="/team/${team.reference}">${team.name}</a></td><td>${team.track}</td>
</tr>`,
  ),
  "ไม่พบคนที่ตรงกับตัวกรอง",
)}`,
    true,
    "members",
  );

// ทำเป็นลิงก์เฉพาะ https เท่านั้น
const link = (url) =>
  url?.startsWith("https://") ? html`<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>` : html`<span>${url}</span>`;

const questions = [["problem", "ปัญหา"], ["idea", "ไอเดีย"], ["impact", "ผลกระทบ"], ["feasibility", "ทำได้จริง"], ["scalability", "ขยายผล"]];

export const teamPage = (t) =>
  page(
    t.name,
    html`<p><a href="/">กลับไปรายชื่อทีม</a></p>
<h1>${t.name}</h1>
<p class="meta">รหัส ${t.reference}, ${t.track}, สมัครเมื่อ ${bangkokTime(t.created_at)}, ยอมรับข้อตกลงฉบับ ${t.consent_version}</p>
<h2>สมาชิก</h2>
${table(
  ["คนที่", "ชื่อ-นามสกุล", "ชั้น", "สถานศึกษา", "อีเมล", "เบอร์โทร"],
  t.members.map(
    (m) => html`<tr><td>${m.position}</td><td>${m.name}</td><td>${m.grade}</td><td>${m.school}</td><td>${m.email}</td><td class="nowrap">${dashedPhone(m.phone)}</td></tr>`,
  ),
  "ไม่มีข้อมูลสมาชิก",
)}
<h2>ผลงาน</h2>
${
  t.submission
    ? html`${questions.map(([key, title]) => html`<h3>${title}</h3><p class="answer">${t.submission[key]}</p>`)}
<h3>สไลด์</h3><p class="answer">${link(t.submission.slide_url)}</p>
<h3>วิดีโอ</h3><p class="answer">${link(t.submission.video_url)}</p>`
    : html`<p class="empty">ไม่มีผลงาน</p>`
}`,
    true,
    "teams",
  );
