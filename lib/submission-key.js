// รหัสกันกดส่งซ้ำ สุ่มในเบราว์เซอร์ เก็บใน localStorage เพื่อให้ปิดแท็บแล้วส่งใหม่ยังได้รหัสใบสมัครเดิม
// ลบเมื่อส่งสำเร็จ และหมดอายุตาม lib/expiry.js
import { isExpired } from "./expiry.js";

const KEY = "hackathon-submit-key";
let memory = null; // ใช้เมื่อเบราว์เซอร์ไม่ยอมให้เก็บ

// ไม่ใช้ crypto.randomUUID เพราะใช้ไม่ได้ตอนเปิดผ่าน http ด้วยเลข IP เช่นลองบนมือถือในวงเดียวกัน
function uuid() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64;
  b[8] = (b[8] & 63) | 128;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

// เก็บแค่ค่าแปลงของอีเมล พอให้รู้ว่าเป็นทีมเดิมไหม โดยไม่ทิ้งอีเมลไว้ในเครื่อง (FNV-1a)
function fingerprint(text) {
  let h = 0x811c9dc5;
  for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 0x01000193);
  return (h >>> 0).toString(16);
}

function stored() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && isExpired(saved.at)) {
      localStorage.removeItem(KEY);
      return null;
    }
    return saved;
  } catch {
    return null;
  }
}

// เรียกตอนเปิดหน้า เพื่อลบรหัสที่หมดอายุ
export function dropExpiredKey() {
  stored();
}

// owner คืออีเมลหัวหน้าทีม ถ้าเปลี่ยนคน ให้สุ่มรหัสใหม่
export function submissionKey(owner) {
  const who = fingerprint(owner);
  let found = stored() ?? memory;
  if (found?.who !== who || isExpired(found.at)) found = { who, key: uuid() };
  memory = { who, key: found.key, at: Date.now() };
  try {
    localStorage.setItem(KEY, JSON.stringify(memory));
  } catch {
    // ใช้ค่าในหน่วยความจำ
  }
  return memory.key;
}

export function clearSubmissionKey() {
  memory = null;
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ไม่มีที่เก็บอยู่แล้ว
  }
}
