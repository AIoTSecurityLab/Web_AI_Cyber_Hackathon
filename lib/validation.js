// ตรวจข้อมูลใบสมัคร ใช้ไฟล์เดียวกันทั้งฝั่งเบราว์เซอร์และ server
// server ต้องตรวจซ้ำเสมอ เพราะข้อมูลจากเบราว์เซอร์ปลอมได้
import { grades, maxMembers, minMembers, tracks } from "../content/register.js";

// ตัดอักขระควบคุมและอักขระที่มองไม่เห็น (เช่น ตัวสลับทิศข้อความ) แล้วยุบช่องว่าง
export function clean(value) {
  if (typeof value !== "string") return "";
  return value
    .slice(0, 500)
    .normalize("NFC")
    .replace(/[\u0000-\u001F\u007F-\u009F\u200B\u200E\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export const cleanPhone = (value) => clean(value).replace(/[\s\-().]/g, "").replace(/^\+66/, "0");

const EMAIL = /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[^\s@<>(),;:".]{2,}$/;
const PHONE = /^0\d{8,9}$/;

export const limits = { team: 60, name: 100, school: 120, email: 120, phone: 20 };

/**
 * @returns {{ ok: true, data: object } | { ok: false, errors: Record<string, string> }}
 * key ของ errors ตรงกับ name ของช่องในฟอร์ม เช่น "team", "members.0.email"
 */
export function validateRegistration(input) {
  const errors = {};
  const source = input && typeof input === "object" ? input : {};

  const track = clean(source.track);
  if (!tracks.some((t) => t.value === track)) errors.track = "เลือก 1 Track";

  const text = (key, value, max) => {
    if (!value) errors[key] = "ต้องกรอกช่องนี้";
    else if (value.length > max) errors[key] = `ยาวได้ไม่เกิน ${max} ตัวอักษร`;
  };

  const team = clean(source.team);
  text("team", team, limits.team);

  const list = Array.isArray(source.members) ? source.members : [];
  if (list.length < minMembers || list.length > maxMembers) errors.members = `ทีมต้องมี ${minMembers}–${maxMembers} คน`;

  const members = list.slice(0, maxMembers).map((raw, i) => {
    const m = raw && typeof raw === "object" ? raw : {};
    const out = { position: i + 1, name: clean(m.name), school: clean(m.school), grade: clean(m.grade), email: null, phone: null };
    text(`members.${i}.name`, out.name, limits.name);
    text(`members.${i}.school`, out.school, limits.school);
    if (!grades.includes(out.grade)) errors[`members.${i}.grade`] = "เลือกชั้น";

    if (i === 0) {
      out.email = clean(m.email).toLowerCase();
      out.phone = cleanPhone(m.phone);
      if (out.email.length > limits.email || !EMAIL.test(out.email))
        errors["members.0.email"] = "อีเมลยังไม่ถูกต้อง เช่น name@example.com";
      if (!PHONE.test(out.phone)) errors["members.0.phone"] = "เบอร์โทรยังไม่ถูกต้อง เช่น 0812345678";
    }
    return out;
  });

  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, data: { track, team, teamKey: team.toLowerCase(), members } };
}
