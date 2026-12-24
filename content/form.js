// ฟอร์มสมัครรอบ Online
// เพิ่มช่อง = เพิ่ม 1 บรรทัดใน fields    เพิ่มขั้น = เพิ่ม 1 ก้อนใน form
// part = ชิ้นส่วนม้าที่ได้เมื่อกรอกช่องนั้นครบ (ไม่ใส่ก็ได้)
//   base ล้อ, leg2 ขาหน้า, leg4 ขาหลัง, body ลำตัว, neck คอ, cloth ผ้าคลุม, rope เชือก, flag ธง, head หัว, tail หาง
import { chars } from "../lib/limits.js";
import { grades, registerText } from "./register.js";

export const sizes = ["2 คน", "3 คน"];
const three = (values) => values.size === "3 คน";

function person(n, part, when) {
  const fields = [
    { type: "head", id: `m${n}`, label: n === 1 ? "คนที่ 1 หัวหน้าทีม" : `คนที่ ${n}` },
    { type: "text", id: `m${n}name`, label: "ชื่อ-นามสกุล", max: chars.name },
    { type: "text", id: `m${n}sch`, label: "สถานศึกษา", max: chars.school },
    { type: "pick", id: `m${n}g`, label: "ชั้นปี", options: grades },
    { type: "email", id: `m${n}mail`, label: "อีเมล", autoComplete: n === 1 ? "email" : "off", member: n, max: chars.email },
    { type: "tel", id: `m${n}tel`, label: "เบอร์โทร", autoComplete: n === 1 ? "tel" : "off", member: n },
  ];
  return fields.map((f) => ({ ...f, part: f.type === "head" ? undefined : part, when }));
}

// หัวข้อที่เป็นช่องเขียนยาว 1 ช่องต่อ 1 ขั้น
function topic(id, rail, title, english, percent, maxWords, part, hint) {
  const max = maxWords > 200 ? chars.longAnswer : chars.answer;
  return { id, rail, title, english, percent, fields: [{ type: "long", id, label: title, maxWords, max, part, hint }] };
}

export const form = [
  {
    id: "track",
    rail: "Track",
    title: "เลือก 1 Track",
    fields: [{ type: "track", id: "track", label: "Track", part: "base" }],
  },
  {
    id: "team",
    rail: "ทีม",
    title: "ทีมของคุณ",
    fields: [
      { type: "text", id: "team", label: "ชื่อทีม", max: chars.team },
      { type: "pick", id: "size", label: "จำนวนสมาชิก", options: sizes, big: true },
      ...person(1, "leg2"),
      ...person(2, "leg4"),
      ...person(3, "leg4", three),
    ],
  },
  topic("prob", "ปัญหา", "ปัญหาและโจทย์", "Problem Statement & Challenge Fit", 20, 200,
    "body", "ปัญหาคืออะไร ใครเดือดร้อน และตรงกับ Track ที่เลือกอย่างไร"),
  topic("idea", "ไอเดีย", "ไอเดียของทีม", "Creativity & Innovation", 30, 300,
    "neck", "ทีมใช้ AI แก้ปัญหานี้อย่างไร และต่างจากวิธีที่มีอยู่ตรงไหน"),
  topic("impact", "ผลกระทบ", "ธุรกิจและผลกระทบ", "Business & Impact", 20, 200,
    "cloth", "ใครได้ประโยชน์ มากแค่ไหน และใครจะเป็นคนใช้หรือจ่ายเงิน"),
  topic("feas", "ทำได้จริง", "ทำได้จริงแค่ไหน", "Feasibility & Technical", 15, 200,
    "rope", "ใช้เทคโนโลยีและข้อมูลอะไร และจะทำต้นแบบให้เสร็จได้อย่างไร"),
  topic("scale", "ขยายผล", "ขยายผลต่อได้ไหม", "Scalability", 15, 200,
    "flag", "ถ้ามีคนใช้เพิ่มขึ้น หรือนำไปใช้ที่อื่น ระบบจะโตต่ออย่างไร"),
  {
    id: "media",
    rail: "สไลด์ วิดีโอ",
    title: "สไลด์และวิดีโอ",
    fields: [
      {
        type: "drive",
        max: chars.url,
        id: "slide",
        label: "ลิงก์สไลด์ (Google Drive)",
        part: "head",
        hint: "อัปโหลดสไลด์ PDF หรือ PPTX ขึ้น Google Drive ตั้งการแชร์เป็น “ทุกคนที่มีลิงก์” แล้ววางลิงก์ที่นี่",
      },
      {
        type: "clip",
        max: chars.url,
        id: "clip",
        label: "ลิงก์วิดีโอนำเสนอ",
        part: "tail",
        hint: "YouTube หรือ Google Drive ตั้งไม่เป็นสาธารณะได้ แต่คนที่มีลิงก์ต้องเปิดดูได้",
      },
    ],
  },
  {
    id: "end",
    rail: "ตรวจ",
    title: "ตรวจก่อนส่ง",
    end: true,
    fields: [{ type: "agree", id: "agree", label: registerText.consent }],
  },
];

export const initialValues = { size: sizes[0] };

// ช่องทางติดต่อที่แสดงหลังส่ง ใส่ลิงก์จริงที่ url
export const contacts = [
  { label: "เข้ากลุ่มผู้สมัคร", text: "[LINE หรือ Discord รอลิงก์]", url: "", main: true },
  { label: "Facebook", text: "[ชื่อเพจ รอผู้จัด]", url: "" },
  { label: "อีเมล", text: "[อีเมลผู้จัด]", url: "" },
  { label: "โทร", text: "[เบอร์ผู้ประสานงาน]", url: "" },
];
