// รหัสกันกดส่งซ้ำ สุ่มในเบราว์เซอร์ เก็บไว้เท่าอายุของแท็บ
const KEY = "hackathon-submit-key";
let memory = null;

// ไม่ใช้ crypto.randomUUID เพราะใช้ไม่ได้ตอนเปิดผ่าน http ด้วยเลข IP เช่นลองบนมือถือในวงเดียวกัน
function uuid() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64;
  b[8] = (b[8] & 63) | 128;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

// owner คืออีเมลหัวหน้าทีม ถ้าเปลี่ยนคน ให้สุ่มรหัสใหม่
export function submissionKey(owner) {
  try {
    memory ??= JSON.parse(sessionStorage.getItem(KEY));
  } catch {
    // ใช้ค่าในหน่วยความจำ
  }
  if (memory?.owner !== owner) memory = { owner, key: uuid() };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(memory));
  } catch {
    // ใช้ค่าในหน่วยความจำ
  }
  return memory.key;
}

export function clearSubmissionKey() {
  memory = null;
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // ไม่มีที่เก็บอยู่แล้ว
  }
}
