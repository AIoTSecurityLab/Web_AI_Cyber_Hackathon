import { registration } from "../content/schedule.js";

const STATES = ["before", "open", "closed"];

export function stateAt(now) {
  if (now < Date.parse(registration.opensAt)) return "before";
  return now > Date.parse(registration.closesAt) ? "closed" : "open";
}

// ทดลองสมัครบน Docker/เซิร์ฟเวอร์ก่อนวันเปิดรับ (REGISTRATION_TEST=true)
// หมดผลเองเมื่อถึงวันเปิด ลืมปิดไว้ก็ไม่ทำให้รับสมัครหลังปิดรับ
export const isEarlyTest = (now = Date.now()) => process.env.REGISTRATION_TEST === "true" && stateAt(now) === "before";

// ตอน npm run dev เปิดให้ลองกรอกเสมอ อยากดูช่วงอื่นให้ต่อท้าย URL ด้วย ?state=before หรือ ?state=closed
// บนเซิร์ฟเวอร์จริงยึดตามวันที่เท่านั้น
export function registrationState(override) {
  if (process.env.NODE_ENV !== "development") return isEarlyTest() ? "open" : stateAt(Date.now());
  return STATES.includes(override) ? override : "open";
}
