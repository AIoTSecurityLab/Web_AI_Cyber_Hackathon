// โครงตาราง แก้ที่ไฟล์นี้ แล้วรัน: npm run db:generate  และ  npm run db:migrate
// ดูเหตุผลของแต่ละตารางได้ใน DATABASE.md
import { sql } from "drizzle-orm";
import { check, integer, pgTable, smallint, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { grades, tracks } from "../content/register.js";
import { chars } from "../lib/limits.js";

// ค่าคงที่จากโค้ดเราเท่านั้น ห้ามใช้ sql.raw กับข้อมูลที่ผู้ใช้กรอก
const oneOf = (column, list) => sql`${column} in (${sql.raw(list.map((v) => `'${v.replaceAll("'", "''")}'`).join(", "))})`;
const sized = (column, max) => sql`char_length(${column}) between 1 and ${sql.raw(String(max))}`;

export const teams = pgTable(
  "teams",
  {
    id: uuid("id").primaryKey(),
    reference: text("reference").notNull(), // รหัสใบสมัครที่แสดงให้ทีม
    submissionKey: uuid("submission_key").notNull(), // กันกดส่งซ้ำ
    track: text("track").notNull(),
    name: text("name").notNull(),
    nameKey: text("name_key").notNull(), // ชื่อทีมแบบตัวพิมพ์เล็ก ใช้กันชื่อซ้ำ
    consentVersion: text("consent_version").notNull(),
    consentedAt: timestamp("consented_at", { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    // ต้องอยู่บนสุด: ถ้ากดส่งซ้ำ ต้องชนข้อนี้ก่อนข้อชื่อทีมซ้ำ
    uniqueIndex("teams_submission_key_unique").on(t.submissionKey),
    uniqueIndex("teams_name_key_unique").on(t.nameKey),
    uniqueIndex("teams_reference_unique").on(t.reference),
    check("teams_track_check", oneOf(t.track, tracks.map((x) => x.value))),
    check("teams_name_check", sized(t.name, chars.team)),
  ],
);

export const members = pgTable(
  "members",
  {
    teamId: uuid("team_id").notNull().references(() => teams.id, { onDelete: "cascade" }),
    position: smallint("position").notNull(), // 1 = หัวหน้าทีม
    name: text("name").notNull(),
    school: text("school").notNull(),
    grade: text("grade").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull(),
  },
  (t) => [
    uniqueIndex("members_team_position_unique").on(t.teamId, t.position),
    // 1 คน สมัครได้ 1 ทีม
    uniqueIndex("members_email_unique").on(sql`lower(${t.email})`),
    uniqueIndex("members_phone_unique").on(t.phone),
    check("members_position_check", sql`${t.position} between 1 and 3`),
    check("members_grade_check", oneOf(t.grade, grades)),
    check("members_name_check", sized(t.name, chars.name)),
    check("members_school_check", sized(t.school, chars.school)),
    check("members_email_check", sized(t.email, chars.email)),
    check("members_phone_check", sql`${t.phone} ~ '^0[0-9]{8,9}$'`),
  ],
);

// ผลงาน แยกจากข้อมูลส่วนตัว ส่งให้กรรมการได้โดยไม่มีอีเมลและเบอร์โทร
export const submissions = pgTable(
  "submissions",
  {
    teamId: uuid("team_id").primaryKey().references(() => teams.id, { onDelete: "cascade" }),
    problem: text("problem").notNull(),
    idea: text("idea").notNull(),
    impact: text("impact").notNull(),
    feasibility: text("feasibility").notNull(),
    scalability: text("scalability").notNull(),
    slideUrl: text("slide_url").notNull(),
    videoUrl: text("video_url").notNull(),
  },
  (t) => [
    check("submissions_problem_check", sized(t.problem, chars.answer)),
    check("submissions_idea_check", sized(t.idea, chars.longAnswer)),
    check("submissions_impact_check", sized(t.impact, chars.answer)),
    check("submissions_feasibility_check", sized(t.feasibility, chars.answer)),
    check("submissions_scalability_check", sized(t.scalability, chars.answer)),
    check("submissions_slide_check", sql`${t.slideUrl} like 'https://%' and ${sized(t.slideUrl, chars.url)}`),
    check("submissions_video_check", sql`${t.videoUrl} like 'https://%' and ${sized(t.videoUrl, chars.url)}`),
  ],
);

// ตัวนับกันยิงรัว เก็บในฐานข้อมูลเพื่อให้ใช้ได้แม้รันเว็บหลายตัว
export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
});
