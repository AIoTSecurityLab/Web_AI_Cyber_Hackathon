// รหัสใบสมัคร 8 ตัว สร้างจากรหัสกันส่งซ้ำ + ค่าลับของเซิร์ฟเวอร์
// กดส่งซ้ำจึงได้รหัสเดิม โดยเว็บไม่ต้องมีสิทธิ์อ่านฐานข้อมูล
import { createHmac } from "node:crypto";

const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32 ตัว ตัด I O 0 1 ที่อ่านสับสน

export function makeReference(submissionKey, secret) {
  if (!secret) throw new Error("ยังไม่ได้ตั้งค่า REFERENCE_SECRET ในไฟล์ .env");
  const bytes = createHmac("sha256", secret).update(submissionKey).digest();
  return Array.from(bytes.subarray(0, 8), (b) => LETTERS[b & 31]).join("");
}
