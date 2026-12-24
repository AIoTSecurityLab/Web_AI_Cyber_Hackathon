import { registration } from "../content/schedule.js";

const STATES = ["before", "open", "closed"];

export function stateAt(now) {
  if (now < Date.parse(registration.opensAt)) return "before";
  return now > Date.parse(registration.closesAt) ? "closed" : "open";
}

// ตอน npm run dev เปิดให้ลองกรอกเสมอ อยากดูช่วงอื่นให้ต่อท้าย URL ด้วย ?state=before หรือ ?state=closed
// บนเซิร์ฟเวอร์จริงยึดตามวันที่เท่านั้น
export function registrationState(override) {
  if (process.env.NODE_ENV !== "development") return stateAt(Date.now());
  return STATES.includes(override) ? override : "open";
}
