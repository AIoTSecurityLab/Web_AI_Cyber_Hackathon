// สร้างไฟล์ .env จาก .env.example พร้อมสุ่มรหัสผ่านให้:  npm run setup
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";

if (existsSync(".env")) {
  if (/^DB_SUPERUSER_PASSWORD=/m.test(readFileSync(".env", "utf8"))) {
    console.log("มีไฟล์ .env อยู่แล้ว ไม่เขียนทับ");
    process.exit(0);
  }
  renameSync(".env", ".env.old");
  console.log("พบ .env รุ่นเก่า เปลี่ยนชื่อเป็น .env.old");
}

const secrets = new Map();
const text = readFileSync(".env.example", "utf8").replace(/change_me_[a-z]+/g, (name) => {
  if (!secrets.has(name)) secrets.set(name, randomBytes(24).toString("hex"));
  return secrets.get(name);
});
writeFileSync(".env", text, { flag: "wx", mode: 0o600 });
console.log("สร้าง .env แล้ว ต่อไปรัน: npm run db:up");
