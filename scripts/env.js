// ใช้ร่วมกันในสคริปต์: อ่าน .env และต่อฐานข้อมูลด้วยบัญชีที่ระบุ
import postgres from "postgres";

try {
  process.loadEnvFile(".env");
} catch {
  // ใช้ค่าจาก environment ของระบบ
}

export function connect(name) {
  if (!process.env[name]) {
    console.error(`ยังไม่ได้ตั้งค่า ${name} (รัน npm run setup ก่อน)`);
    process.exit(1);
  }
  return postgres(process.env[name], { max: 1, connect_timeout: 10, onnotice: () => {} });
}
