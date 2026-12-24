// อายุของข้อมูลที่เก็บในเบราว์เซอร์ผู้กรอก (แบบร่าง และรหัสกันส่งซ้ำ)
import { registration } from "../content/schedule.js";

export const KEEP_DAYS = 7;
const KEEP_MS = KEEP_DAYS * 24 * 60 * 60 * 1000;

// หมดอายุเมื่อเกิน KEEP_DAYS วันนับจาก savedAt หรือปิดรับสมัครแล้ว
export function isExpired(savedAt, now = Date.now()) {
  return !Number.isFinite(savedAt) || now - savedAt > KEEP_MS || now > Date.parse(registration.closesAt);
}
