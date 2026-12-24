import "server-only";
import { randomUUID } from "node:crypto";
import { getDb } from "@/db";
import { members, teams } from "@/db/schema";

const DUPLICATES = {
  teams_name_key_unique: ["team", "ชื่อทีมนี้มีคนใช้แล้ว"],
  members_leader_email_unique: ["members.0.email", "อีเมลนี้ใช้สมัครไปแล้ว"],
};

// สร้าง id เองแทนการใช้ returning() เพื่อให้บัญชีของเว็บไม่ต้องมีสิทธิ์อ่านตาราง
export async function saveRegistration(data) {
  const teamId = randomUUID();
  try {
    await getDb().transaction(async (tx) => {
      await tx.insert(teams).values({ id: teamId, track: data.track, name: data.team, nameKey: data.teamKey });
      await tx.insert(members).values(data.members.map((m) => ({ id: randomUUID(), teamId, ...m })));
    });
  } catch (error) {
    const pg = error?.cause ?? error;
    const duplicate = pg?.code === "23505" && DUPLICATES[pg.constraint_name];
    if (duplicate) return { ok: false, errors: { [duplicate[0]]: duplicate[1] } };
    throw error;
  }
  return { ok: true, reference: teamId.slice(0, 8).toUpperCase() };
}
