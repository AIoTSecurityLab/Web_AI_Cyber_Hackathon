// ตรวจและจัดรูปข้อมูลที่ฝั่งเซิร์ฟเวอร์ก่อนบันทึก ไม่เชื่อสิ่งที่เบราว์เซอร์ส่งมา
// ถ้าเพิ่มช่องในฟอร์ม ต้องทำ 3 ที่: content/form.js, db/schema.js และไฟล์นี้
import { form } from "../content/form.js";
import { checkField, normalizePhone } from "./form-rules.js";
import { chars } from "./limits.js";

const fields = form.flatMap((p) => p.fields).filter((f) => f.type !== "head");

// ตัดอักขระควบคุมที่มองไม่เห็น (ฐานข้อมูลเก็บอักขระว่าง \0 ไม่ได้)
const clean = (s) => s.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "").trim();
const oneLine = (s) => s.replace(/\s+/g, " ");
// ชื่อทีมที่ต่างกันแค่ตัวพิมพ์ ช่องว่าง หรืออักขระล่องหน ถือว่าซ้ำ
const nameKey = (s) => oneLine(s.normalize("NFKC").replace(/\p{Cf}/gu, "")).trim().toLowerCase();

export function checkSubmission(input) {
  const values = {};
  for (const f of fields) {
    const raw = input?.[f.id];
    if (f.type === "agree") values[f.id] = raw === true;
    else values[f.id] = typeof raw === "string" && raw.length <= 20000 ? clean(raw) : "";
  }

  const errors = {};
  for (const f of fields) {
    const message = checkField(f, values);
    if (message) errors[f.id] = message;
  }
  for (const id of ["slide", "clip"]) {
    if (!errors[id] && new URL(values[id]).href.length > chars.url) errors[id] = "ลิงก์ยาวเกินไป";
  }
  if (!errors.team && !nameKey(values.team)) errors.team = "ต้องกรอกช่องนี้";
  if (Object.keys(errors).length) return { ok: false, errors };

  const members = [];
  for (let n = 1; n <= Number.parseInt(values.size, 10); n++) {
    members.push({
      position: n,
      name: oneLine(values[`m${n}name`]),
      school: oneLine(values[`m${n}sch`]),
      grade: values[`m${n}g`],
      email: values[`m${n}mail`].toLowerCase(),
      phone: normalizePhone(values[`m${n}tel`]),
    });
  }

  return {
    ok: true,
    data: {
      team: { track: values.track, name: oneLine(values.team), nameKey: nameKey(values.team) },
      members,
      submission: {
        problem: values.prob,
        idea: values.idea,
        impact: values.impact,
        feasibility: values.feas,
        scalability: values.scale,
        slideUrl: new URL(values.slide).href,
        videoUrl: new URL(values.clip).href,
      },
    },
  };
}
