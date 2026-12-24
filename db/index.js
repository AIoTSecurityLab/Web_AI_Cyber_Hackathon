// การต่อฐานข้อมูลของเว็บ ใช้บัญชี hackathon_app ซึ่งเพิ่มใบสมัครได้แต่อ่านไม่ได้
// ที่อยู่และรหัสผ่านอยู่ในไฟล์ .env (DATABASE_URL) ห้ามเขียนลงในโค้ด
import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

// เก็บ connection ไว้ใน globalThis กันเปิดซ้ำตอน hot reload
const store = globalThis;

export function getDb() {
  if (!store.__db) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("ยังไม่ได้ตั้งค่า DATABASE_URL ในไฟล์ .env");
    const client = postgres(url, {
      max: Number(process.env.DATABASE_POOL_MAX) || 10,
      connect_timeout: 10,
      idle_timeout: 30,
    });
    store.__db = drizzle(client);
  }
  return store.__db;
}
