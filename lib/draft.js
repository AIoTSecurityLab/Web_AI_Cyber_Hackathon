// แบบร่างเก็บในเบราว์เซอร์ของผู้กรอกเท่านั้น (localStorage) ไม่ส่งออกไปไหน
// หมดอายุตาม lib/expiry.js
import { isExpired } from "./expiry.js";

const KEY = "hackathon-draft-v1";

// คืนแบบร่างที่ยังใช้ได้ ถ้าหมดอายุแล้วลบทิ้งตรงนี้
function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (!saved?.values || typeof saved.values !== "object") return null;
    if (isExpired(saved.savedAt)) {
      localStorage.removeItem(KEY);
      return null;
    }
    return saved;
  } catch {
    return null;
  }
}

export const hasDraft = () => !!read();
export const loadDraft = () => read()?.values ?? null;

// โยน error ถ้าเบราว์เซอร์ไม่ยอมให้เก็บ
export function saveDraft(values) {
  const old = read();
  // เปิดดูเฉยๆ ไม่นับเป็นการแก้ วันหมดอายุจึงไม่เลื่อน
  const same = old && JSON.stringify(old.values) === JSON.stringify(values);
  localStorage.setItem(KEY, JSON.stringify({ values, savedAt: same ? old.savedAt : Date.now() }));
}

export function clearDraft() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ไม่มีที่เก็บอยู่แล้ว
  }
}
