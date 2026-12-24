// แบบร่างเก็บในเบราว์เซอร์ของผู้กรอกเท่านั้น (localStorage) ไม่ส่งออกไปไหน
const KEY = "hackathon-draft-v1";

export function hasDraft() {
  try {
    return !!localStorage.getItem(KEY);
  } catch {
    return false;
  }
}

// โยน error ถ้าเบราว์เซอร์ไม่ยอมให้เก็บ
export function saveDraft(values) {
  localStorage.setItem(KEY, JSON.stringify({ values }));
}

export function loadDraft() {
  try {
    const values = JSON.parse(localStorage.getItem(KEY))?.values;
    return values && typeof values === "object" ? values : null;
  } catch {
    return null;
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ไม่มีที่เก็บอยู่แล้ว
  }
}
