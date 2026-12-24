import "server-only";
import { randomUUID } from "node:crypto";
import { getDb } from "@/db";
import { members, submissions, teams } from "@/db/schema";

// บันทึกทีม สมาชิก และผลงานในครั้งเดียว พลาดตรงไหนจะไม่บันทึกเลยทั้งชุด
// ไม่ใช้ returning() เพราะบัญชีของเว็บไม่มีสิทธิ์อ่านตาราง
export async function saveRegistration({ team, members: people, submission }, extra) {
  const teamId = randomUUID();
  let position = 0;
  try {
    await getDb().transaction(async (tx) => {
      await tx.insert(teams).values({ id: teamId, ...extra, ...team });
      for (const person of people) {
        position = person.position;
        await tx.insert(members).values({ teamId, ...person });
      }
      await tx.insert(submissions).values({ teamId, ...submission });
    });
  } catch (error) {
    const pg = error?.cause ?? error;
    if (pg?.code !== "23505") throw error; // 23505 = ข้อมูลซ้ำ
    const taken = "ใช้สมัครไปแล้ว ถ้าไม่ใช่คุณ ติดต่อผู้จัด";
    switch (pg.constraint_name) {
      case "teams_submission_key_unique":
        return { ok: true, repeat: true }; // ใบเดิมที่บันทึกไปแล้ว
      case "teams_name_key_unique":
        return { ok: false, errors: { team: "ชื่อทีมนี้มีคนใช้แล้ว ถ้าคุณเคยกดส่งไปแล้ว ใบสมัครอาจเข้าระบบแล้ว ติดต่อผู้จัดก่อนเปลี่ยนชื่อ" } };
      case "members_email_unique":
        return { ok: false, errors: { [`m${position}mail`]: `อีเมลนี้${taken}` } };
      case "members_phone_unique":
        return { ok: false, errors: { [`m${position}tel`]: `เบอร์นี้${taken}` } };
      default:
        throw error;
    }
  }
  return { ok: true };
}
