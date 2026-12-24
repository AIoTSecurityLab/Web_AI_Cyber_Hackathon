import { sql } from "drizzle-orm";
import { check, index, integer, pgTable, smallint, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

// แก้ตารางที่ไฟล์นี้ แล้วรัน: npm run db:generate  และ  npm run db:migrate

export const teams = pgTable(
  "teams",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    track: text("track").notNull(),
    name: text("name").notNull(),
    nameKey: text("name_key").notNull(), // ชื่อทีมแบบตัวพิมพ์เล็ก ใช้กันชื่อซ้ำ
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("teams_name_key_unique").on(t.nameKey),
    index("teams_created_at_index").on(t.createdAt),
    check("teams_track_check", sql`${t.track} in ('Red Team', 'Blue Team', 'Purple Team', 'Others')`),
  ],
);

export const members = pgTable(
  "members",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    teamId: uuid("team_id").notNull().references(() => teams.id, { onDelete: "cascade" }),
    position: smallint("position").notNull(), // 1 = หัวหน้าทีม
    name: text("name").notNull(),
    school: text("school").notNull(),
    grade: text("grade").notNull(),
    email: text("email"), // เก็บเฉพาะหัวหน้าทีม
    phone: text("phone"), // เก็บเฉพาะหัวหน้าทีม
  },
  (t) => [
    uniqueIndex("members_team_position_unique").on(t.teamId, t.position),
    uniqueIndex("members_leader_email_unique").on(sql`lower(${t.email})`).where(sql`${t.position} = 1`),
    check("members_position_check", sql`${t.position} between 1 and 3`),
    check("members_grade_check", sql`${t.grade} in ('ม.5', 'ม.6')`),
  ],
);

// ตัวนับกันยิงรัว เก็บในฐานข้อมูลเพื่อให้ใช้ได้แม้รันเว็บหลายตัว
export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
});
