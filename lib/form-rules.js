// กติกาตรวจข้อมูลของฟอร์มรอบ Online (ไม่แตะ DOM ใช้ทดสอบได้ และนำไปใช้ฝั่งเซิร์ฟเวอร์ต่อได้)
// การตรวจในเบราว์เซอร์ไม่ใช่ด่านความปลอดภัย เมื่อต่อ backend ต้องตรวจซ้ำที่เซิร์ฟเวอร์

import { tracks } from "../content/register.js";

// ภาษาไทยไม่เว้นวรรคระหว่างคำ จึงใช้ตัวตัดคำของเบราว์เซอร์
const segmenter = globalThis.Intl?.Segmenter ? new Intl.Segmenter("th", { granularity: "word" }) : null;

export function countWords(text = "") {
  const t = text.trim();
  if (!t) return 0;
  if (!segmenter) return Math.ceil(t.replace(/\s/g, "").length / 4);
  let n = 0;
  for (const piece of segmenter.segment(t)) if (piece.isWordLike) n++;
  return n;
}

// คืนชื่อบริการ ถ้าเป็นลิงก์ https ของ YouTube หรือ Google Drive
export function videoHost(value = "") {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || url.pathname.length < 2 || url.username) return "";
    const host = url.hostname.replace(/^(www|m)\./, "");
    if (host === "youtu.be" || host === "youtube.com") return "YouTube";
    return host === "drive.google.com" ? "Google Drive" : "";
  } catch {
    return "";
  }
}

// ลิงก์แชร์จาก Google Drive หรือ Google Slides ไม่รับหน้าแรกของ Drive ที่ก๊อปมาจากแถบที่อยู่
export function isDriveLink(value = "") {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || url.username) return false;
    if (url.hostname === "docs.google.com") return /^\/presentation\/(u\/\d+\/)?d\/[\w-]+/.test(url.pathname);
    if (url.hostname !== "drive.google.com") return false;
    if (url.pathname === "/open") return !!url.searchParams.get("id");
    return /^\/(file\/(u\/\d+\/)?d|drive\/(u\/\d+\/)?folders)\/[\w-]+/.test(url.pathname);
  } catch {
    return false;
  }
}

export const isShown = (field, values) => !field.when || field.when(values);

export const normalizePhone = (value = "") => String(value).replace(/[\s().-]/g, "").replace(/^\+66/, "0");

// คืนข้อความผิดพลาด หรือ "" ถ้าผ่าน
export function checkField(field, values) {
  if (field.type === "head" || field.optional || !isShown(field, values)) return "";
  const value = String(values[field.id] ?? "").trim();
  if (field.type === "track") return tracks.some((t) => t.value === value) ? "" : "เลือก 1 Track ก่อนไปต่อ";
  if (field.type === "agree") return values[field.id] ? "" : "ติ๊กยินยอมก่อนส่ง";
  if (field.type === "pick") return field.options.includes(value) ? "" : "เลือก 1 ข้อ";
  if (!value) return "ต้องกรอกช่องนี้";
  if (field.max && [...value].length > field.max) return `ยาวเกินไป ใส่ได้ไม่เกิน ${field.max} ตัวอักษร`;

  if (field.type === "long") {
    const n = countWords(value);
    if (n > field.maxWords) return `เกิน ${field.maxWords} คำ ตัดออกอีก ${n - field.maxWords} คำ`;
  }
  if (field.type === "email") {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(value)) return "อีเมลยังไม่ถูกต้อง เช่น name@example.com";
    for (let i = 1; i < field.member; i++) {
      if (String(values[`m${i}mail`] ?? "").trim().toLowerCase() === value.toLowerCase()) return `อีเมลซ้ำกับคนที่ ${i}`;
    }
  }
  if (field.type === "tel") {
    const digits = normalizePhone(value);
    if (!/^0\d{8,9}$/.test(digits)) return "เบอร์โทรยังไม่ถูกต้อง เช่น 0812345678";
    for (let i = 1; i < field.member; i++) {
      if (normalizePhone(values[`m${i}tel`]) === digits) return `เบอร์ซ้ำกับคนที่ ${i}`;
    }
  }
  if (field.type === "drive" && !isDriveLink(value)) return "วางลิงก์แชร์จาก Google Drive หรือ Google Slides ที่ขึ้นต้นด้วย https://";
  if (field.type === "clip" && !videoHost(value)) return "ใช้ลิงก์จาก YouTube หรือ Google Drive ที่ขึ้นต้นด้วย https://";
  return "";
}

export const isPageDone = (page, values) => page.fields.every((f) => !checkField(f, values));
